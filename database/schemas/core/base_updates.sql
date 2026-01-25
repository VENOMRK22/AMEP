-- Add contact_number column to profiles table
alter table profiles 
add column if not exists contact_number text;

-- Ensure other columns exist (idempotent checks in case they were missed, though they shouldn't be)
-- roll_number, standard, division, medium, teaching_subjects, teaching_standards are already in the base schema.

comment on column profiles.contact_number is 'User contact number collected during onboarding';
