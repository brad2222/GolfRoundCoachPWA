create extension if not exists "pgcrypto";

create type tee_shot_result as enum (
  'fairway',
  'miss_left',
  'miss_right',
  'penalty',
  'not_applicable'
);

create type gir_result as enum ('yes', 'no');
create type up_and_down_result as enum ('made', 'missed', 'not_applicable');
create type putt_count as enum ('0', '1', '2', '3+');
create type first_putt_result as enum ('holed', 'short', 'long', 'not_applicable');
create type commitment_grade as enum ('A', 'B', 'C');
create type swing_focus as enum ('target_focused', 'swing_thought_present');
create type round_status as enum ('in_progress', 'complete');

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

create table courses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  tee_name text not null,
  created_at timestamptz not null default now()
);

create table course_holes (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  hole_number int not null check (hole_number between 1 and 18),
  par int not null check (par between 3 and 6),
  unique (course_id, hole_number)
);

create table rounds (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid references courses(id) on delete set null,
  course_name text not null,
  tee_name text not null,
  round_date date not null default current_date,
  status round_status not null default 'in_progress',
  created_at timestamptz not null default now()
);

create table round_holes (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references rounds(id) on delete cascade,
  hole_number int not null check (hole_number between 1 and 18),
  par int not null check (par between 3 and 6),
  score int not null check (score between 1 and 12),
  tee_shot tee_shot_result not null default 'fairway',
  gir gir_result not null default 'no',
  up_and_down up_and_down_result not null default 'not_applicable',
  putts putt_count not null default '2',
  first_putt first_putt_result not null default 'not_applicable',
  commitment commitment_grade not null default 'A',
  focus swing_focus not null default 'target_focused',
  unique (round_id, hole_number)
);

create index courses_user_id_idx on courses(user_id);
create index course_holes_course_id_idx on course_holes(course_id);
create index rounds_user_id_idx on rounds(user_id);
create index rounds_round_date_idx on rounds(round_date desc);
create index round_holes_round_id_idx on round_holes(round_id);

alter table profiles enable row level security;
alter table courses enable row level security;
alter table course_holes enable row level security;
alter table rounds enable row level security;
alter table round_holes enable row level security;

create policy "Profiles are readable by owner"
on profiles for select
using (auth.uid() = id);

create policy "Profiles are editable by owner"
on profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "Courses are readable by owner"
on courses for select
using (auth.uid() = user_id);

create policy "Courses are insertable by owner"
on courses for insert
with check (auth.uid() = user_id);

create policy "Courses are editable by owner"
on courses for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Courses are deletable by owner"
on courses for delete
using (auth.uid() = user_id);

create policy "Course holes are readable by course owner"
on course_holes for select
using (
  exists (
    select 1 from courses
    where courses.id = course_holes.course_id
    and courses.user_id = auth.uid()
  )
);

create policy "Course holes are insertable by course owner"
on course_holes for insert
with check (
  exists (
    select 1 from courses
    where courses.id = course_holes.course_id
    and courses.user_id = auth.uid()
  )
);

create policy "Course holes are editable by course owner"
on course_holes for update
using (
  exists (
    select 1 from courses
    where courses.id = course_holes.course_id
    and courses.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from courses
    where courses.id = course_holes.course_id
    and courses.user_id = auth.uid()
  )
);

create policy "Course holes are deletable by course owner"
on course_holes for delete
using (
  exists (
    select 1 from courses
    where courses.id = course_holes.course_id
    and courses.user_id = auth.uid()
  )
);

create policy "Rounds are readable by owner"
on rounds for select
using (auth.uid() = user_id);

create policy "Rounds are insertable by owner"
on rounds for insert
with check (auth.uid() = user_id);

create policy "Rounds are editable by owner"
on rounds for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Rounds are deletable by owner"
on rounds for delete
using (auth.uid() = user_id);

create policy "Round holes are readable by round owner"
on round_holes for select
using (
  exists (
    select 1 from rounds
    where rounds.id = round_holes.round_id
    and rounds.user_id = auth.uid()
  )
);

create policy "Round holes are insertable by round owner"
on round_holes for insert
with check (
  exists (
    select 1 from rounds
    where rounds.id = round_holes.round_id
    and rounds.user_id = auth.uid()
  )
);

create policy "Round holes are editable by round owner"
on round_holes for update
using (
  exists (
    select 1 from rounds
    where rounds.id = round_holes.round_id
    and rounds.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from rounds
    where rounds.id = round_holes.round_id
    and rounds.user_id = auth.uid()
  )
);

create policy "Round holes are deletable by round owner"
on round_holes for delete
using (
  exists (
    select 1 from rounds
    where rounds.id = round_holes.round_id
    and rounds.user_id = auth.uid()
  )
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
