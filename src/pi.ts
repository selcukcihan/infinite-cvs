import { spawn } from "node:child_process";
import type { AppConfig } from "./types.js";

interface PiRunOptions {
  config: AppConfig;
  cwd: string;
  prompt: string;
  model?: string | null;
  tools?: string[];
  files?: string[];
}

export async function runPi(options: PiRunOptions): Promise<string> {
  const { config, cwd, prompt, model, tools = [], files = [] } = options;
  const args = [
    "-p",
    "--no-session",
    "--no-context-files",
    "--no-extensions",
    "--no-skills",
    "--no-prompt-templates",
    "--thinking",
    config.agents.thinking,
  ];
  if (model) args.push("--model", model);
  if (tools.length > 0) args.push("--tools", tools.join(","));
  else args.push("--no-tools");
  args.push(...files.map((file) => `@${file}`), prompt);

  return new Promise((resolve, reject) => {
    const child = spawn(config.agents.command, args, {
      cwd,
      env: { ...process.env, NO_COLOR: "1", FORCE_COLOR: "0" },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk: Buffer) => (stdout += chunk.toString()));
    child.stderr.on("data", (chunk: Buffer) => (stderr += chunk.toString()));
    const timer = setTimeout(() => {
      child.kill("SIGTERM");
      reject(new Error(`Pi timed out after ${config.agents.timeout_minutes} minutes`));
    }, config.agents.timeout_minutes * 60_000);
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve(stdout.trim());
      else reject(new Error(`Pi exited with ${code}\n${stderr.slice(-3000)}\n${stdout.slice(-1000)}`));
    });
  });
}
