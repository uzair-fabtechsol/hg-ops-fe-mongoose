// Formats a file that Claude just wrote or edited, using the project's Prettier
const { spawnSync } = require("node:child_process");

let input = "";
process.stdin.on("data", (chunk) => (input += chunk));
process.stdin.on("end", () => {
  const file = JSON.parse(input).tool_input?.file_path;

  // Only source files are formatted, so docs and config files stay untouched
  if (!file || !/\.(tsx?|css)$/.test(file)) return;

  const prettier = require.resolve("prettier/bin/prettier.cjs");
  const result = spawnSync(process.execPath, [prettier, "--write", file], {
    encoding: "utf8",
  });

  if (result.status !== 0) process.stderr.write(result.stderr || "Prettier failed");
});
