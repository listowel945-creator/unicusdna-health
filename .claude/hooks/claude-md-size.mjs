#!/usr/bin/env node
// Reminds the owner to split CLAUDE.md once it gets big.
// Runs at session start and after any edit to CLAUDE.md.
// Threshold: 200 lines or 16 KB, whichever comes first.
import { readFileSync, existsSync } from "node:fs";
import { join, basename } from "node:path";

const MAX_LINES = 200;
const MAX_BYTES = 16 * 1024;

let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let input = {};
  try { input = JSON.parse(raw || "{}"); } catch {}
  const event = input.hook_event_name || "SessionStart";

  // After an edit, only check when the edited file is CLAUDE.md.
  if (event === "PostToolUse") {
    const file = String(input.tool_input?.file_path || "");
    if (basename(file) !== "CLAUDE.md") process.exit(0);
  }

  const dir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const path = join(dir, "CLAUDE.md");
  if (!existsSync(path)) process.exit(0);

  const text = readFileSync(path, "utf8");
  const lines = text.split("\n").length;
  const bytes = Buffer.byteLength(text);
  if (lines <= MAX_LINES && bytes <= MAX_BYTES) process.exit(0);

  const msg =
    `CLAUDE.md is getting big (${lines} lines, ${Math.round(bytes / 1024)} KB; limit ${MAX_LINES} lines or 16 KB). ` +
    `Remind the owner to split it: move sections into files under docs/claude/ (for example supabase.md, brand.md, videos.md) ` +
    `and import them from CLAUDE.md with lines like @docs/claude/supabase.md. Ask before splitting.`;

  process.stdout.write(
    JSON.stringify({
      systemMessage: msg,
      hookSpecificOutput: { hookEventName: event, additionalContext: msg },
    }),
  );
  process.exit(0);
});
