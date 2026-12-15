-- Login único e de 3 dias, e bloqueio de quem faz pedidos demais.

-- O papel só existe na sessão mais nova da conta, e por até 3 dias depois do login.
-- Entrar em outro lugar derruba a anterior na hora, mesmo que o token dela ainda valha.
-- Como toda política passa por aqui, a regra alcança todas as tabelas.
create or replace function privado.papel() returns text
language sql stable security definer set search_path = '' as $$
  select p.papel
  from public.perfis p
  join auth.sessions s on s.user_id = p.id
  where p.id = (select auth.uid()) and p.ativo
    and s.id = ((select auth.jwt()) ->> 'session_id')::uuid
    and s.created_at > now() - interval '3 days'
    and not exists (
      select from auth.sessions nova
      where nova.user_id = s.user_id and (nova.created_at, nova.id) > (s.created_at, s.id)
    )
$$;

-- Antes, o próprio perfil abria para qualquer token da conta
alter policy ler on public.perfis
  using ((id = (select auth.uid()) and (select privado.papel()) is not null) or (select privado.papel()) = 'admin');

create table privado.acessos (
  chave text primary key,
  inicio timestamptz not null default now(),
  quantidade int not null default 0,
  bloqueado_ate timestamptz
);
alter table privado.acessos enable row level security;
revoke all on privado.acessos from public, anon, authenticated;

-- Soma p_soma pedidos à chave e devolve quantos segundos faltam de bloqueio (0 = liberado).
-- Passou de p_limite dentro da janela, bloqueia. Durante o bloqueio, nada é somado.
create function public.contar_acesso(p_chave text, p_soma int, p_limite int, p_janela interval, p_bloqueio interval) returns int
language plpgsql security definer set search_path = '' as $$
declare a privado.acessos;
begin
  insert into privado.acessos as t (chave, quantidade) values (p_chave, p_soma)
  on conflict (chave) do update set
    inicio = case when t.inicio < now() - p_janela then now() else t.inicio end,
    quantidade = case when t.inicio < now() - p_janela then p_soma else t.quantidade + p_soma end
    where t.bloqueado_ate is null or t.bloqueado_ate < now()
  returning * into a;

  if a.chave is null then
    select * into a from privado.acessos where chave = p_chave;
  elsif a.quantidade > p_limite then
    update privado.acessos set bloqueado_ate = now() + p_bloqueio, inicio = now(), quantidade = 0
    where chave = p_chave returning * into a;
  elsif a.quantidade = p_soma then
    -- Janela nova: aproveita para não guardar o IP de ninguém por mais de um dia
    delete from privado.acessos where inicio < now() - interval '1 day';
  end if;
  return greatest(0, ceil(extract(epoch from a.bloqueado_ate - now())))::int;
end $$;
revoke execute on function public.contar_acesso(text, int, int, interval, interval) from public, anon, authenticated;
grant execute on function public.contar_acesso(text, int, int, interval, interval) to service_role;
