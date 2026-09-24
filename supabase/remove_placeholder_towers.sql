-- Removes only the placeholder towers shown in the Tower Management screenshot.
-- Run this in the Supabase SQL Editor while signed in as a project administrator.

delete from public.towers
where name in (
  'Azure Urban Resort Residences',
  'Bellagio Towers',
  'Century City Towers',
  'Discovery Primea',
  'Eight Forbestown Road',
  'Fairways Tower',
  'Grand Hyatt Residences',
  'High Street South Tower',
  'Icon Residences',
  'Jazz Residences',
  'Test tower'
)
returning id, name;
