create table if not exists tasks (
    id bigserial primary key,
    title varchar(255) not null,
    description text,
    status varchar(255) not null,
    created_at timestamptz not null
);