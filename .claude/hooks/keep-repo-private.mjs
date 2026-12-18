#!/usr/bin/env node
// PreToolUse hook: blocks tool calls that would make this repo public or
// publish its code. Exit code 2 = block the call and tell Claude why.
// Project rule: this repository stays private. Only the owner can lift that.

let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let input = {};
  try {
    input = JSON.parse(raw || "{}");
  } catch {
    process.exit(0);
  }
  const tool = String(input.tool_name || "");
  const text =
    tool === "Bash"
      ? String(input.tool_input?.command || "")
      : JSON.stringify(input.tool_input || {});
  const t = text.toLowerCase().replace(/\s+/g, " ");

  const rules = [
    // gh CLI: change visibility or create a public repo
    [/gh repo edit\b.*--visibility[ =]?(public|internal)/, "changing repo visibility"],
    [/gh repo create\b.*--public/, "creating a public repo"],
    // REST API / MCP: private=false or visibility=public
    [/private["']?\s*[:=]\s*["']?false/, "setting private=false"],
    [/visibility["']?\s*[:=]\s*["']?(public|internal)/, "setting visibility to public"],
    // Publishing code to public places
    [/gh gist create\b/, "creating a gist (can expose code)"],
    [/\bnpm publish\b|\byarn publish\b|\bpnpm publish\b/, "publishing the package to npm"],
    [/git remote (add|set-url)\b/, "adding or changing a git remote"],
  ];

  // Only check shell commands and GitHub-related MCP tools.
  const relevant = tool === "Bash" || /github/i.test(tool);
  if (!relevant) process.exit(0);

  for (const [re, why] of rules) {
    if (re.test(t)) {
      process.stderr.write(
        `Blocked by keep-repo-private hook: ${why}. This repository must stay private ` +
          `and its code must not be published. Ask the owner first; only they can change this hook.\n`,
      );
      process.exit(2);
    }
  }
  process.exit(0);
});
