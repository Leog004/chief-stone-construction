-- An empty post_id represents the board itself, including empty boards.
create table public.idea_pins (
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  board_id text not null check (length(board_id) between 1 and 100),
  title text not null check (length(title) between 1 and 50),
  post_id text not null default '' check (length(post_id) <= 200),
  primary key (owner_id, board_id, post_id)
);
alter table public.idea_pins enable row level security;
revoke all on public.idea_pins from public, anon, authenticated;
grant select, insert, delete on public.idea_pins to authenticated;
create policy own_ideas on public.idea_pins for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
