-- Apply after schema.sql. Phase 3 rewards are isolated from legacy progress.
create table if not exists public.lingua_rewards(user_id uuid primary key references auth.users(id) on delete cascade,xp integer not null default 0 check(xp>=0));
create table if not exists public.lingua_reward_events(user_id uuid references auth.users(id) on delete cascade,event_id text not null,kind text not null,award integer not null,created_at timestamptz default now(),primary key(user_id,event_id));
alter table public.lingua_rewards enable row level security;
alter table public.lingua_reward_events enable row level security;
drop policy if exists rewards_read on public.lingua_rewards;
create policy rewards_read on public.lingua_rewards for select to authenticated using(auth.uid()=user_id);
drop policy if exists events_read on public.lingua_reward_events;
create policy events_read on public.lingua_reward_events for select to authenticated using(auth.uid()=user_id);
create or replace function public.lingua_reward(event_id text,event_kind text,score integer) returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); award integer; total integer;
begin
if uid is null or length($1)>100 or length($1)<1 then raise exception 'Invalid request'; end if;
award:=case when $2='lesson' and $3=100 then 25 when $2='conversation' and $3=100 then 5 else 0 end;
if award=0 then raise exception 'Invalid event'; end if;
insert into public.lingua_rewards(user_id,xp) values(uid,0) on conflict do nothing;
insert into public.lingua_reward_events(user_id,event_id,kind,award) values(uid,$1,$2,award) on conflict do nothing;
if found then update public.lingua_rewards set xp=xp+award where user_id=uid; end if;
select xp into total from public.lingua_rewards where user_id=uid;
return jsonb_build_object('xp',total,'level',1+total/100,'award',award);
end $$;
revoke all on function public.lingua_reward(text,text,integer) from public,anon;
grant execute on function public.lingua_reward(text,text,integer) to authenticated;
