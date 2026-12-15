-- O motivo da perda também entra no histórico, e nunca fica em branco

alter table public.negociacoes add constraint motivo_da_perda_escrito
  check (motivo_perda is null or char_length(btrim(motivo_perda)) between 2 and 300);

create or replace function privado.registrar_historico() returns trigger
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
  -- detalhe: "venda" ou "perdida: motivo"
  if (old.etapa, old.motivo_perda) is distinct from (new.etapa, new.motivo_perda) then
    insert into public.negociacao_eventos (negociacao_id, tipo, detalhe, autor_id)
      values (new.id, 'etapa', new.etapa || coalesce(': ' || new.motivo_perda, ''), autor);
  end if;
  return null;
end $$;
