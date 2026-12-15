create table if not exists ai_usage (
  user_id text not null,
  day date not null,
  uses integer not null default 0,
  primary key (user_id, day)
);