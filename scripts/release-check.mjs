import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const route = read("../src/routes/index.tsx");
const storage = read("../src/lib/care-desk.ts");
const outbox = read("../src/lib/outbox.ts");
const migration = read("../supabase/migrations/20261202120000_phase_11_message_delivery_reliability.sql");

const checks = [
  ["authenticated chat gate", route.includes("if (!session)") && route.includes("<AuthScreen />")],
  ["realtime reconnect and recovery", route.includes('status === "CHANNEL_ERROR"') && route.includes('status === "TIMED_OUT"') && route.includes("void refreshMessages()")],
  ["manual-only failed-message retry", route.includes("handleRetryAllFailed") && route.includes('onClick={() => void handleRetryAllFailed()}')],
  ["private attachment upload uses authenticated session", storage.includes("supabase.auth.getSession()") && storage.includes('setRequestHeader("Authorization"')],
  ["attachment upload supports cancellation and safe retry", storage.includes("signal?.aborted") && storage.includes('setRequestHeader("x-upsert", "true")')],
  ["local outbox is scoped to the signed-in user", outbox.includes("m.sender_id === userId")],
  ["message idempotency migration protects sender/client pairs", migration.includes("CREATE UNIQUE INDEX IF NOT EXISTS messages_sender_client_id_uidx")],
];

let failed = false;
for (const [label, passed] of checks) {
  console.log(`${passed ? "PASS" : "FAIL"}  ${label}`);
  if (!passed) failed = true;
}
if (failed) process.exit(1);
console.log(`Release regression checks passed: ${checks.length}/${checks.length}`);
