#!/usr/bin/env node
// Reminds the owner to update the daily scheduled tasks whenever project
// code, CLAUDE.md, skills, hooks or prompts change. Runs after file edits.
// Reminds once per session so it doesn't repeat on every edit.
import { existsSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, isAbsolute } from "node:path";

// Keep this list in step with the scheduled tasks (claude.ai > Scheduled).
const TASKS = [
  "UnicusDNA – Daily Short script",
  "Security & site check",
  "Content ideas",
  "Status & neuroscience brief",
  "Drive backup",
];

// Paths that don't count as a project change.
const IGNORE = [/^node_modules\//, /^\.next\//, /^out\//, /^coverage\//, /^\.vercel\//];

let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let input = {};
  try { input = JSON.parse(raw || "{}"); } catch { process.exit(0); }

  const file = String(input.tool_input?.file_path || input.tool_input?.notebook_path || "");
  if (!file) process.exit(0);
  const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const rel = relative(root, file).replace(/\\/g, "/");
  // Only files inside this project count.
  if (!rel || rel.startsWith("..") || isAbsolute(rel)) process.exit(0);
  if (IGNORE.some((re) => re.test(rel))) process.exit(0);

  // Once per session.
  const id = String(input.session_id || "nosession").replace(/[^\w-]/g, "");
  const marker = join(tmpdir(), `unicusdna-sched-reminder-${id}`);
  if (existsSync(marker)) process.exit(0);
  try { writeFileSync(marker, rel); } catch {}

  const msg =
    `Project changed (${rel}). Reminder for the owner: check whether the daily scheduled tasks ` +
    `need the same change: ${TASKS.map((t) => `"${t}"`).join(", ")}. ` +
    `When you report this work, end your reply by telling the owner which tasks may need updating and why, ` +
    `or that none do. Don't edit the scheduled tasks without the owner's yes.`;

  process.stdout.write(
    JSON.stringify({
      systemMessage: msg,
      hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: msg },
    }),
  );
  process.exit(0);
});
