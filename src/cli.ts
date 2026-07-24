#!/usr/bin/env node
import { Command } from "commander";
import { buildAll } from "./build.js";
import { evaluateVariants } from "./evaluate.js";
import { generateVariants } from "./generate.js";
import { runPipeline } from "./pipeline.js";
import { syncProfile } from "./profile.js";
import { serveForever } from "./server.js";

const program = new Command().name("infinite-cvs").description("Generate, judge, and publish static portfolio variants");

program.command("sync-profile").description("Refresh candidate-profile.yaml from its configured source").action(syncProfile);
program.command("build").description("Render all validated variants into dist/").action(buildAll);
program.command("serve").option("-p, --port <port>", "port", "4173").action(async ({ port }) => {
  await buildAll();
  await serveForever(Number(port));
});
program
  .command("generate")
  .requiredOption("-p, --prompt <prompt>", "creative steering prompt")
  .option("-n, --count <count>", "number of variants", "5")
  .option("-r, --round <round>", "evolution round", "1")
  .action(async ({ prompt, count, round }) => {
    await generateVariants(prompt, positiveInt(count, "count"), positiveInt(round, "round"));
    await buildAll();
  });
program.command("evaluate").description("Screenshot and judge all current variants").action(async () => {
  await evaluateVariants();
});
program
  .command("run")
  .requiredOption("-p, --prompt <prompt>", "creative steering prompt")
  .option("-n, --count <count>", "variants per round", "5")
  .option("-r, --rounds <rounds>", "generation/evaluation rounds", "1")
  .action(({ prompt, count, rounds }) => runPipeline(prompt, positiveInt(count, "count"), positiveInt(rounds, "rounds")));

function positiveInt(value: string, name: string): number {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 1) throw new Error(`${name} must be a positive integer`);
  return parsed;
}

program.parseAsync().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
