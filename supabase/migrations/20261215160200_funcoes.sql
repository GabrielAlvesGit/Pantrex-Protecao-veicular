-- Leitura da configuração no mesmo formato do dados.json, e escritas que mexem
-- em mais de uma tabela numa transação só. Todas respeitam as políticas de acesso
-- de quem chama, menos gravar_cotacao, que só o servidor executa.

create function public.ler_configuracao() returns jsonb
language sql stable security invoker set search_path = '' as $$
select jsonb_build_object(
  'regionais', (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', r.id, 'nome', r.nome,
      'ufs', (select coalesce(jsonb_agg(u.uf order by u.uf), '[]') from public.regional_ufs u where u.regional_id = r.id)
    ) order by r.nome), '[]') from public.regionais r),
  'bases', (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', b.id, 'nome', b.nome, 'publico', b.publico,
      'regionais', (select coalesce(jsonb_agg(br.regional_id order by br.regional_id), '[]') from public.base_regionais br where br.base_id = b.id)
    ) order by b.nome), '[]') from public.bases b),
  'categorias', (select coalesce(jsonb_agg(to_jsonb(c) order by c.id), '[]') from public.categorias c),
  'servicos', (select coalesce(jsonb_agg(to_jsonb(s) order by s.nome), '[]') from public.servicos s),
  'adicionais', (
    select coalesce(jsonb_agg(to_jsonb(a) || jsonb_build_object(
      'conflita_com', (select coalesce(jsonb_agg(x.conflita_com order by x.conflita_com), '[]') from public.adicional_conflitos x where x.adicional_id = a.id)
    ) order by a.nome), '[]') from public.adicionais a),
  'planos', (
    select coalesce(jsonb_agg(to_jsonb(p) || jsonb_build_object(
      'regionais', (select coalesce(jsonb_agg(pr.regional_id order by pr.regional_id), '[]') from public.plano_regionais pr where pr.plano_id = p.id),
      'composicao', (
        select coalesce(jsonb_object_agg(pr.regional_id, jsonb_build_object(
          'servicos', (select coalesce(jsonb_agg(jsonb_build_object('servico', ps.servico_id, 'detalhe', ps.detalhe) order by ps.ordem), '[]')
                       from public.plano_servicos ps where ps.plano_id = p.id and ps.regional_id = pr.regional_id),
          'adicionais', (select coalesce(jsonb_agg(jsonb_build_object('adicional', pa.adicional_id, 'preco_centavos', pa.preco_centavos) order by pa.ordem), '[]')
                         from public.plano_adicionais pa where pa.plano_id = p.id and pa.regional_id = pr.regional_id)
        )), '{}') from public.plano_regionais pr where pr.plano_id = p.id)
    ) order by p.ordem), '[]') from public.planos p),
  'tabelas', (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', t.id, 'regional', t.regional_id, 'nome', t.nome, 'vigente_de', t.vigente_de, 'vigente_ate', t.vigente_ate,
      'adesao_padrao_centavos', t.adesao_padrao_centavos, 'lista_de_veiculos', t.lista_de_veiculos,
      'faixas', (
        select coalesce(jsonb_agg(jsonb_build_object(
          'categoria', f.categoria_id, 'fipe_de_centavos', f.fipe_de_centavos, 'fipe_ate_centavos', f.fipe_ate_centavos,
          'adesao_centavos', f.adesao_centavos, 'cobra_rastreador', f.cobra_rastreador,
          'participacao', case when f.participacao_bps is null
            then jsonb_build_object('tipo', 'fixa', 'centavos', f.participacao_centavos)
            else jsonb_build_object('tipo', 'percentual', 'bps', f.participacao_bps) end,
          'mensalidades', (select coalesce(jsonb_object_agg(m.plano_id, m.mensalidade_centavos), '{}') from public.faixa_mensalidades m where m.faixa_id = f.id)
        ) order by f.categoria_id, f.fipe_de_centavos), '[]') from public.faixas f where f.tabela_id = t.id)
    ) order by t.regional_id, t.vigente_de desc), '[]') from public.tabelas_preco t)
)
$$;

create function public.salvar_regional(p jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.regionais (id, nome) values (p->>'id', btrim(p->>'nome'))
    on conflict (id) do update set nome = excluded.nome;
  delete from public.regional_ufs where regional_id = p->>'id' and not (p->'ufs') ? uf;
  -- Estado marcado aqui sai da regional em que estava
  insert into public.regional_ufs (uf, regional_id) select u, p->>'id' from jsonb_array_elements_text(p->'ufs') u
    on conflict (uf) do update set regional_id = excluded.regional_id;
end $$;

create function public.salvar_base(p jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.bases (id, nome, publico) values (p->>'id', btrim(p->>'nome'), p->>'publico')
    on conflict (id) do update set nome = excluded.nome, publico = excluded.publico;
  delete from public.base_regionais where base_id = p->>'id';
  insert into public.base_regionais (base_id, regional_id) select p->>'id', r from jsonb_array_elements_text(p->'regionais') r;
end $$;

-- aplicar_nos_planos: leva o preço novo a todos os planos que já oferecem o adicional
create function public.salvar_adicional(p jsonb, aplicar_nos_planos boolean default false) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.adicionais (id, nome, preco_centavos) values (p->>'id', btrim(p->>'nome'), (p->>'preco_centavos')::bigint)
    on conflict (id) do update set nome = excluded.nome, preco_centavos = excluded.preco_centavos;
  -- O conflito vale nos dois sentidos
  delete from public.adicional_conflitos where p->>'id' in (adicional_id, conflita_com);
  insert into public.adicional_conflitos (adicional_id, conflita_com)
    select p->>'id', c from jsonb_array_elements_text(p->'conflita_com') c
    union select c, p->>'id' from jsonb_array_elements_text(p->'conflita_com') c;
  if aplicar_nos_planos then
    update public.plano_adicionais set preco_centavos = (p->>'preco_centavos')::bigint where adicional_id = p->>'id';
  end if;
end $$;

create function public.salvar_plano(p jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.planos (id, nome, descricao, tipo_veiculo, ordem)
    values (p->>'id', btrim(p->>'nome'), btrim(p->>'descricao'), p->>'tipo_veiculo', (p->>'ordem')::int)
    on conflict (id) do update set nome = excluded.nome, descricao = excluded.descricao,
      tipo_veiculo = excluded.tipo_veiculo, ordem = excluded.ordem;
  delete from public.plano_regionais where plano_id = p->>'id';
  insert into public.plano_regionais (plano_id, regional_id) select p->>'id', r from jsonb_array_elements_text(p->'regionais') r;
  insert into public.plano_servicos (plano_id, regional_id, servico_id, detalhe, ordem)
    select p->>'id', c.key, s.value->>'servico', nullif(btrim(s.value->>'detalhe'), ''), s.ordinality
    from jsonb_each(p->'composicao') c, jsonb_array_elements(c.value->'servicos') with ordinality s
    where (p->'regionais') ? c.key;
  insert into public.plano_adicionais (plano_id, regional_id, adicional_id, preco_centavos, ordem)
    select p->>'id', c.key, a.value->>'adicional', (a.value->>'preco_centavos')::bigint, a.ordinality
    from jsonb_each(p->'composicao') c, jsonb_array_elements(c.value->'adicionais') with ordinality a
    where (p->'regionais') ? c.key;
end $$;

create function public.salvar_tabela(p jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
declare f jsonb; nova bigint;
begin
  insert into public.tabelas_preco (id, regional_id, nome, vigente_de, vigente_ate, adesao_padrao_centavos, lista_de_veiculos)
    values (p->>'id', p->>'regional', btrim(p->>'nome'), (p->>'vigente_de')::date, (p->>'vigente_ate')::date,
      (p->>'adesao_padrao_centavos')::bigint, p->>'lista_de_veiculos')
    on conflict (id) do update set nome = excluded.nome, vigente_de = excluded.vigente_de, vigente_ate = excluded.vigente_ate,
      adesao_padrao_centavos = excluded.adesao_padrao_centavos;
  delete from public.faixas where tabela_id = p->>'id';
  for f in select * from jsonb_array_elements(p->'faixas') loop
    insert into public.faixas (tabela_id, categoria_id, fipe_de_centavos, fipe_ate_centavos, adesao_centavos,
        participacao_centavos, participacao_bps, cobra_rastreador)
      values (p->>'id', f->>'categoria', (f->>'fipe_de_centavos')::bigint, (f->>'fipe_ate_centavos')::bigint, (f->>'adesao_centavos')::bigint,
        case when f->'participacao'->>'tipo' = 'fixa' then (f->'participacao'->>'centavos')::bigint end,
        case when f->'participacao'->>'tipo' = 'percentual' then (f->'participacao'->>'bps')::int end,
        (f->>'cobra_rastreador')::boolean)
      returning id into nova;
    insert into public.faixa_mensalidades (faixa_id, plano_id, mensalidade_centavos)
      select nova, m.key, m.value::bigint from jsonb_each_text(f->'mensalidades') m;
  end loop;
end $$;

-- ------------------------------------------------------------ negociação
create function public.salvar_negociacao(p jsonb) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare n uuid := (p->>'id')::uuid;
begin
  if n is null then
    insert into public.negociacoes (cliente_nome, cliente_celular, cliente_email, placa, tipo, marca, modelo, ano_modelo, valor_fipe_centavos, uf)
      values (btrim(p->>'cliente_nome'), p->>'cliente_celular', p->>'cliente_email', p->>'placa', p->>'tipo', btrim(p->>'marca'),
        btrim(p->>'modelo'), (p->>'ano_modelo')::int, (p->>'valor_fipe_centavos')::bigint, p->>'uf')
      returning id into n;
    insert into public.negociacao_eventos (negociacao_id, tipo, autor_id) values (n, 'criada', auth.uid());
  else
    update public.negociacoes set cliente_nome = btrim(p->>'cliente_nome'), cliente_celular = p->>'cliente_celular',
      cliente_email = p->>'cliente_email', placa = p->>'placa', tipo = p->>'tipo', marca = btrim(p->>'marca'), modelo = btrim(p->>'modelo'),
      ano_modelo = (p->>'ano_modelo')::int, valor_fipe_centavos = (p->>'valor_fipe_centavos')::bigint, uf = p->>'uf', atualizado_em = now()
      where id = n;
    if not found then raise exception 'negociação não encontrada' using errcode = 'no_data_found'; end if;
    insert into public.negociacao_eventos (negociacao_id, tipo, autor_id) values (n, 'editada', auth.uid());
  end if;
  return n;
end $$;

create function public.mover_negociacao(negociacao uuid, para text, motivo text default null) returns void
language plpgsql security invoker set search_path = '' as $$
declare de text;
begin
  select etapa into de from public.negociacoes where id = negociacao for update;
  if not found then raise exception 'negociação não encontrada' using errcode = 'no_data_found'; end if;
  if de = para then return; end if;
  update public.negociacoes set etapa = para, atualizado_em = now(),
    motivo_perda = case when para = 'perdida' then btrim(motivo) end where id = negociacao;
  insert into public.negociacao_eventos (negociacao_id, tipo, detalhe, autor_id) values (negociacao, 'etapa', para, auth.uid());
end $$;

-- Registra o envio da proposta e leva a negociação para "Em negociação"
create function public.registrar_envio(cotacao uuid, meio text) returns void
language plpgsql security invoker set search_path = '' as $$
declare n uuid;
begin
  select negociacao_id into n from public.cotacoes where id = cotacao and status = 'ok';
  if not found then raise exception 'cotação não encontrada' using errcode = 'no_data_found'; end if;
  insert into public.negociacao_eventos (negociacao_id, cotacao_id, tipo, detalhe, autor_id) values (n, cotacao, 'envio', meio, auth.uid());
  if exists (select 1 from public.negociacoes where id = n and etapa in ('novo_lead', 'cotacao')) then
    perform public.mover_negociacao(n, 'em_negociacao');
  end if;
end $$;

-- Só o servidor chama, depois de calcular. Repetir a mesma chave devolve a cotação já gravada.
create function public.gravar_cotacao(p jsonb) returns table (id uuid, numero bigint, token text)
language plpgsql security invoker set search_path = '' as $$
declare c public.cotacoes;
begin
  insert into public.cotacoes (token, chave, negociacao_id, criado_por, status, data, valida_ate, mensalidade_centavos, retrato)
    values (p->>'token', (p->>'chave')::uuid, (p->>'negociacao_id')::uuid, (p->>'criado_por')::uuid, p->>'status', (p->>'data')::date,
      (p->>'valida_ate')::date, (p->>'mensalidade_centavos')::bigint, p->'retrato')
    on conflict (chave) do nothing returning * into c;
  if c.id is null then
    select * into c from public.cotacoes x where x.chave = (p->>'chave')::uuid;
  else
    insert into public.negociacao_eventos (negociacao_id, cotacao_id, tipo, autor_id) values (c.negociacao_id, c.id, 'cotacao', c.criado_por);
    update public.negociacoes n set etapa = case when n.etapa = 'novo_lead' then 'cotacao' else n.etapa end, atualizado_em = now()
      where n.id = c.negociacao_id;
  end if;
  return query select c.id, c.numero, c.token;
end $$;

revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated, service_role;
revoke execute on function public.gravar_cotacao(jsonb) from authenticated;
