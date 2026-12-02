# Popotso Chat — release and security checklist

## Automated checks
Run `bun run check:release` and `bun run build`. The release check guards key client-side invariants: authenticated chat entry, bounded realtime recovery, explicit user-triggered outbox retries, authenticated/cancellable attachment uploads, user-scoped local outbox records, and the sender/client message idempotency migration.

## Supabase deployment checks (manual)
- Keep the `messages` table protected by the existing authenticated-member RLS policies. Do not add anonymous/public read or write policies.
- Keep the `chat-attachments` bucket private. Storage read, upload, and delete policies must remain limited to authenticated members and the intended user-owned paths.
- Apply the Phase 11 migration in the Supabase SQL editor. It intentionally stops if duplicate non-null sender/client IDs already exist; investigate duplicates before retrying and do not bulk-delete chat history.
- Confirm the deployed Supabase project has the expected authentication users, RLS policies, storage policies, and realtime publication configuration.
- Never put a Supabase service-role key or other server secret in browser code, Vite variables, or committed files. Browser requests must use the signed-in user's session and publishable key.

## Device smoke test
1. Sign in as each family member and confirm the existing chat history loads.
2. Send text, image, video, document, and voice-note messages on Wi-Fi.
3. Repeat a small send on mobile data; interrupt connectivity during a message and confirm the message remains recoverable.
4. Turn airplane mode on and off. Confirm chat sync reconnects and missed server messages appear without force-stopping the app.
5. Confirm failed messages are retried only after the user chooses Retry, or uses Retry all.
6. Confirm delivered messages do not reappear as failed local outbox entries after reload.
7. Confirm calls, typing indicators, read receipts, reactions, games, and message replies still work.

Automated client checks do not replace the manual Supabase policy review or two-device release test.
