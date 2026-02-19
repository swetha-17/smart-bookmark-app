-- Run this in: Supabase Dashboard → SQL Editor
-- This enables real-time sync on the bookmarks table.

-- 1. Enable Replica Identity FULL so DELETE events carry the full old row
--    (without this, payload.old.id is null and cross-tab deletes don't propagate)
ALTER TABLE bookmarks REPLICA IDENTITY FULL;

-- 2. Add bookmarks to the supabase_realtime publication
--    (this is what makes Supabase broadcast postgres_changes events for this table)
ALTER PUBLICATION supabase_realtime ADD TABLE bookmarks;
