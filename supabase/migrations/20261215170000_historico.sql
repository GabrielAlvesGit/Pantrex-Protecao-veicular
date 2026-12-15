-- O histórico é escrito pelo banco, por qualquer caminho. Ninguém logado grava evento
-- direto, escolhe data ou muda etapa sem deixar registro.

drop policy criar on public.negociacao_eventos;
revoke insert on public.negociacao_eventos from authenticated;

-- Só as colunas que a tela preenche. Dono e datas ficam com o banco.
revoke insert, update on public.negociacoes from authenticated;
grant insert (cliente_nome, cliente_celular, cliente_email, placa, tipo, marca, modelo, ano_modelo, valor_fipe_centavos, uf)
  on public.negociacoes to authenticated;
grant update (cliente_nome, cliente_celular, cliente_email, placa, tipo, marca, modelo, ano_modelo, valor_fipe_centavos, uf, etapa, motivo_perda)
  on public.negociacoes to authenticated;

create function privado.marcar_atualizacao() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.atualizado_em := now();
  return new;
end $$;
create trigger negociacao_atualizada before update on public.negociacoes
  for each row execute function privado.marcar_atualizacao();

create function privado.registrar_historico() returns trigger
language plpgsql security definer set search_path = '' as $$
declare autor uuid := (select auth.uid());
begin
  -- Sem autor é o servidor gravando a cotação, que já tem o próprio evento
  if autor is null then return null; end if;
  if tg_op = 'INSERT' then
    insert into public.negociacao_eventos (negociacao_id, tipo, autor_id) values (new.id, 'criada', autor);
    return null;
  end if;
  if (old.cliente_nome, old.cliente_celular, old.cliente_email, old.placa, old.tipo, old.marca, old.modelo, old.ano_modelo, old.valor_fipe_centavos, old.uf)
    is distinct from
     (new.cliente_nome, new.cliente_celular, new.cliente_email, new.placa, new.tipo, new.marca, new.modelo, new.ano_modelo, new.valor_fipe_centavos, new.uf) then
    insert into public.negociacao_eventos (negociacao_id, tipo, autor_id) values (new.id, 'editada', autor);
  end if;
  if old.etapa <> new.etapa then
    insert into public.negociacao_eventos (negociacao_id, tipo, detalhe, autor_id) values (new.id, 'etapa', new.etapa, autor);
  end if;
  return null;
end $$;
revoke execute on function privado.registrar_historico() from public;
create trigger negociacao_no_historico after insert or update on public.negociacoes
  for each row execute function privado.registrar_historico();

create or replace function public.salvar_negociacao(p jsonb) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare n uuid := (p->>'id')::uuid;
begin
  if n is null then
    insert into public.negociacoes (cliente_nome, cliente_celular, cliente_email, placa, tipo, marca, modelo, ano_modelo, valor_fipe_centavos, uf)
      values (btrim(p->>'cliente_nome'), p->>'cliente_celular', p->>'cliente_email', p->>'placa', p->>'tipo', btrim(p->>'marca'),
        btrim(p->>'modelo'), (p->>'ano_modelo')::int, (p->>'valor_fipe_centavos')::bigint, p->>'uf')
      returning id into n;
  else
    update public.negociacoes set cliente_nome = btrim(p->>'cliente_nome'), cliente_celular = p->>'cliente_celular',
      cliente_email = p->>'cliente_email', placa = p->>'placa', tipo = p->>'tipo', marca = btrim(p->>'marca'), modelo = btrim(p->>'modelo'),
      ano_modelo = (p->>'ano_modelo')::int, valor_fipe_centavos = (p->>'valor_fipe_centavos')::bigint, uf = p->>'uf'
      where id = n;
    if not found then raise exception 'negociação não encontrada' using errcode = 'no_data_found'; end if;
  end if;
  return n;
end $$;

create or replace function public.mover_negociacao(negociacao uuid, para text, motivo text default null) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  update public.negociacoes set etapa = para, motivo_perda = case when para = 'perdida' then nullif(btrim(motivo), '') end
    where id = negociacao and etapa <> para;
  if not found and not exists (select 1 from public.negociacoes where id = negociacao) then
    raise exception 'negociação não encontrada' using errcode = 'no_data_found';
  end if;
end $$;

-- Escreve no histórico, por isso roda como dono e confere aqui quem está pedindo
create or replace function public.registrar_envio(cotacao uuid, meio text) returns void
language plpgsql security definer set search_path = '' as $$
declare n uuid;
begin
  if meio not in ('whatsapp', 'link') then raise exception 'meio inválido' using errcode = 'check_violation'; end if;
  select g.id into n from public.cotacoes c join public.negociacoes g on g.id = c.negociacao_id
    where c.id = cotacao and c.status = 'ok'
      and (privado.papel() = 'admin' or (privado.papel() is not null and g.vendedor_id = (select auth.uid())));
  if not found then raise exception 'cotação não encontrada' using errcode = 'no_data_found'; end if;
  insert into public.negociacao_eventos (negociacao_id, cotacao_id, tipo, detalhe, autor_id) values (n, cotacao, 'envio', meio, (select auth.uid()));
  update public.negociacoes set etapa = 'em_negociacao' where id = n and etapa in ('novo_lead', 'cotacao');
end $$;
