-- Enable UUID extension if not already enabled
create extension if not exists "uuid-ossp";

-- Add type column to messages table if it doesn't exist
alter table if exists messages 
add column if not exists type text not null default 'text';

-- Add metadata JSONB column to store additional data like file info
alter table if exists messages 
add column if not exists metadata jsonb;

-- Create a storage bucket for videos if it doesn't exist
insert into storage.buckets (id, name, public)
values ('videos', 'videos', true)
on conflict (id) do nothing;

-- Set up storage policies for the videos bucket
create policy "Public Access" on storage.objects for select
using (bucket_id = 'videos');

create policy "Allow uploads" on storage.objects for insert
with check (bucket_id = 'videos' and (storage.foldername(name))[1] = 'chat-videos');

-- Update existing messages to have a type of 'text'
update messages 
set type = 'text' 
where type is null or type = '';
