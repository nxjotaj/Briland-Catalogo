-- Admin pode remover usuário (Auth + perfil em cascade)

create or replace function public.admin_delete_user(target_id uuid)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'Apenas administradores podem excluir usuários';
  end if;

  if target_id = auth.uid() then
    raise exception 'Você não pode excluir sua própria conta por aqui';
  end if;

  delete from auth.users where id = target_id;
end;
$$;

grant execute on function public.admin_delete_user(uuid) to authenticated;
