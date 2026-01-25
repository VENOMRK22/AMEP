    -- =============================================
    -- SYSTEM SETTINGS SCHEMA
    -- Key-Value store for global platform configurations
    -- =============================================

    create table if not exists system_settings (
        key text primary key,
        value text not null,
        label text,
        description text,
        updated_at timestamptz default now()
    );

    -- Enable RLS
    alter table system_settings enable row level security;

    -- Policies:
    -- 1. Everyone can read settings (public) - or authenticated only? Authenticated is safer.
    create policy "Authenticated users can read settings"
    on system_settings for select
    to authenticated
    using (true);

    -- 2. Only Admins can update settings
    create policy "Admins can update settings"
    on system_settings for update
    to authenticated
    using (
        exists (
            select 1 from profiles
            where profiles.id = auth.uid()
            and profiles.role = 'admin'
        )
    );

    -- Seed defaults
    insert into system_settings (key, value, label, description) values
    ('school_name', 'Quasar High School', 'School Name', 'The official name displayed on portal'),
    ('academic_year', '2025-2026', 'Academic Year', 'Current running academic session'),
    ('contact_email', 'admin@quasar.edu', 'Contact Email', 'Support contact for students')
    on conflict (key) do nothing;
