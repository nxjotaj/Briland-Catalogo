-- Impede que usuários alterem próprio role/status

create or replace function public.prevent_privilege_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() = old.id and not public.is_admin() then
    if new.role is distinct from old.role or new.status is distinct from old.status then
      raise exception 'Alteração de permissão não permitida';
    end if;
  end if;
  return new;
end;
$$;

create trigger users_prevent_privilege_escalation
  before update on public.users
  for each row
  execute function public.prevent_privilege_escalation();
