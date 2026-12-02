-- Phase 11: make each sender's client-generated message ID idempotent.
-- This prevents duplicate chat rows when a send times out after the database commits.
-- Existing NULL client_id values are preserved for legacy messages.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM public.messages
    WHERE client_id IS NOT NULL
    GROUP BY sender_id, client_id
    HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION 'Duplicate sender_id/client_id pairs already exist in public.messages. Resolve those duplicates before applying the Phase 11 unique index.';
  END IF;
END
$$;

CREATE UNIQUE INDEX IF NOT EXISTS messages_sender_client_id_uidx
  ON public.messages (sender_id, client_id)
  WHERE client_id IS NOT NULL;
