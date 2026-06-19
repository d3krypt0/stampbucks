-- supabase/migrations/001_initial_schema.sql

-- ─── Tables ───────────────────────────────────────────────────────────────────

create table cafes (
  id               uuid primary key default gen_random_uuid(),
  owner_id         uuid references auth.users on delete set null,
  slug             varchar(63) unique not null,
  name             varchar(255) not null,
  logo_url         text,
  primary_color    varchar(7)  not null default '#2d6a4f',
  secondary_color  varchar(7)  not null default '#52b788',
  stamps_required  int         not null default 10,
  reward_name      varchar(255) not null default 'Free Coffee',
  staff_pin_hash   varchar(255),
  is_active        boolean     not null default true,
  created_at       timestamptz not null default now()
);

create table customers (
  id           uuid primary key references auth.users on delete cascade,
  phone        varchar(20) unique not null,
  display_name varchar(255),
  created_at   timestamptz not null default now()
);

create table loyalty_cards (
  id             uuid primary key default gen_random_uuid(),
  customer_id    uuid not null references customers on delete cascade,
  cafe_id        uuid not null references cafes on delete cascade,
  stamp_count    int  not null default 0,
  total_earned   int  not null default 0,
  total_redeemed int  not null default 0,
  created_at     timestamptz not null default now(),
  unique(customer_id, cafe_id)
);

create table stamp_tokens (
  id         uuid primary key default gen_random_uuid(),
  token      uuid unique not null default gen_random_uuid(),
  cafe_id    uuid not null references cafes on delete cascade,
  expires_at timestamptz not null,
  used_at    timestamptz,
  used_by    uuid references customers on delete set null,
  created_at timestamptz not null default now()
);

create table redemption_tokens (
  id              uuid primary key default gen_random_uuid(),
  token           uuid unique not null default gen_random_uuid(),
  loyalty_card_id uuid not null references loyalty_cards on delete cascade,
  expires_at      timestamptz not null,
  used_at         timestamptz,
  created_at      timestamptz not null default now()
);

create table redemptions (
  id                   uuid primary key default gen_random_uuid(),
  loyalty_card_id      uuid not null references loyalty_cards on delete cascade,
  redemption_token_id  uuid not null references redemption_tokens on delete cascade,
  stamps_at_redemption int  not null,
  reward_name          varchar(255) not null,
  created_at           timestamptz not null default now()
);

-- ─── RLS ──────────────────────────────────────────────────────────────────────

alter table cafes             enable row level security;
alter table customers         enable row level security;
alter table loyalty_cards     enable row level security;
alter table stamp_tokens      enable row level security;
alter table redemption_tokens enable row level security;
alter table redemptions       enable row level security;

-- cafes: owner reads/updates own cafe; service role handles superadmin ops
create policy "cafe owner read"   on cafes for select using (owner_id = auth.uid());
create policy "cafe owner update" on cafes for update using (owner_id = auth.uid());

-- customers: read/write own row only
create policy "customer self read"   on customers for select using (id = auth.uid());
create policy "customer self insert" on customers for insert with check (id = auth.uid());
create policy "customer self update" on customers for update using (id = auth.uid());

-- loyalty_cards: customer sees own; cafe owner sees their cafe's cards
create policy "customer reads own cards" on loyalty_cards for select
  using (customer_id = auth.uid());
create policy "cafe owner reads cafe cards" on loyalty_cards for select
  using (cafe_id in (select id from cafes where owner_id = auth.uid()));

-- stamp_tokens, redemption_tokens, redemptions: all mutations via service role
-- (cashier PIN flow and customer redemption flow go through server API routes)
create policy "service role only stamp_tokens"      on stamp_tokens      for all using (false);
create policy "service role only redemption_tokens" on redemption_tokens for all using (false);
create policy "service role only redemptions"       on redemptions       for all using (false);
