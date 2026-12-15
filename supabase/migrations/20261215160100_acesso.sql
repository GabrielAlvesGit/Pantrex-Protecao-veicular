-- Quem pode ver e mudar o quê. Sem login, nenhuma tabela responde.

create schema privado;
grant usage on schema privado to authenticated, service_role;

-- Papel de quem está logado, ou nulo se o acesso foi desativado.
-- Vem da tabela perfis, e não do token, que o próprio usuário pode alterar.
create function privado.papel() returns text
language sql stable security definer set search_path = '' as $$
  select papel from public.perfis where id = (select auth.uid()) and ativo
$$;
revoke execute on function privado.papel() from public;
grant execute on function privado.papel() to authenticated, service_role;

-- R26: a cotação é um retrato. Vale para qualquer usuário, inclusive a chave secreta.
create function privado.recusar_mudanca() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'A cotação gerada não pode ser alterada nem apagada. Faça uma nova.'
    using errcode = 'restrict_violation';
end $$;
create trigger cotacao_imutavel before update or delete on public.cotacoes
  for each row execute function privado.recusar_mudanca();
create trigger cotacao_nao_esvazia before truncate on public.cotacoes
  for each statement execute function privado.recusar_mudanca();

do $$
declare t text;
begin
  -- Configuração: quem está ativo lê, só o administrador escreve
  foreach t in array array[
    'regionais', 'regional_ufs', 'bases', 'base_regionais', 'categorias', 'servicos', 'adicionais',
    'adicional_conflitos', 'planos', 'plano_regionais', 'plano_servicos', 'plano_adicionais',
    'veiculo_marcas', 'tabelas_preco', 'faixas', 'faixa_mensalidades'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('create policy ler on public.%I for select to authenticated using ((select privado.papel()) is not null)', t);
    execute format('create policy criar on public.%I for insert to authenticated with check ((select privado.papel()) = ''admin'')', t);
    execute format('create policy mudar on public.%I for update to authenticated using ((select privado.papel()) = ''admin'') with check ((select privado.papel()) = ''admin'')', t);
    execute format('create policy apagar on public.%I for delete to authenticated using ((select privado.papel()) = ''admin'')', t);
  end loop;

  foreach t in array array['perfis', 'negociacoes', 'cotacoes', 'negociacao_eventos'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

-- A lista de veículos e as categorias são só importadas
revoke insert, update, delete on public.veiculo_marcas, public.categorias from authenticated;

-- Perfis: cada um vê o seu, o administrador vê e muda todos. Quem cria é o servidor.
grant select, update on public.perfis to authenticated;
create policy ler on public.perfis for select to authenticated
  using (id = (select auth.uid()) or (select privado.papel()) = 'admin');
create policy mudar on public.perfis for update to authenticated
  using ((select privado.papel()) = 'admin') with check ((select privado.papel()) = 'admin');

-- Negociações: o vendedor vê as suas, o administrador vê todas
grant select, insert, update on public.negociacoes to authenticated;
create policy ler on public.negociacoes for select to authenticated
  using ((vendedor_id = (select auth.uid()) and (select privado.papel()) is not null) or (select privado.papel()) = 'admin');
create policy criar on public.negociacoes for insert to authenticated
  with check (vendedor_id = (select auth.uid()) and (select privado.papel()) is not null);
create policy mudar on public.negociacoes for update to authenticated
  using ((vendedor_id = (select auth.uid()) and (select privado.papel()) is not null) or (select privado.papel()) = 'admin')
  with check ((vendedor_id = (select auth.uid()) and (select privado.papel()) is not null) or (select privado.papel()) = 'admin');

-- Cotações: só leitura. Quem grava é o servidor, depois de recalcular o preço.
grant select on public.cotacoes to authenticated;
create policy ler on public.cotacoes for select to authenticated
  using (negociacao_id in (select id from public.negociacoes));

grant select, insert on public.negociacao_eventos to authenticated;
create policy ler on public.negociacao_eventos for select to authenticated
  using (negociacao_id in (select id from public.negociacoes));
create policy criar on public.negociacao_eventos for insert to authenticated
  with check (
    autor_id = (select auth.uid())
    and negociacao_id in (select id from public.negociacoes)
    and tipo in ('criada', 'editada', 'envio', 'etapa')
  );
