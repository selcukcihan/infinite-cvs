import fs from "node:fs/promises";
import path from "node:path";
import { plannedBriefsSchema } from "./agent-schema.js";
import { loadConfig } from "./config.js";
import { runPi } from "./pi.js";
import { rootDir, variantsDir } from "./paths.js";
import type { Evaluation, VariantBrief } from "./types.js";
import { extractJson, pathExists, readJson, slugify } from "./util.js";

async function existingSlugs(): Promise<Set<string>> {
  if (!(await pathExists(variantsDir))) return new Set();
  return new Set(await fs.readdir(variantsDir));
}

export async function topEvaluationContext(limit = 8): Promise<string> {
  if (!(await pathExists(variantsDir))) return "No earlier results yet.";
  const summaries: Array<{ evaluation: Evaluation; brief: VariantBrief }> = [];
  for (const slug of await fs.readdir(variantsDir)) {
    const evaluationPath = path.join(variantsDir, slug, "evaluation.json");
    const briefPath = path.join(variantsDir, slug, "brief.json");
    if (await pathExists(evaluationPath)) {
      summaries.push({
        evaluation: await readJson<Evaluation>(evaluationPath),
        brief: await readJson<VariantBrief>(briefPath),
      });
    }
  }
  return JSON.stringify(
    summaries
      .sort((a, b) => b.evaluation.overall - a.evaluation.overall)
      .slice(0, limit)
      .map(({ evaluation, brief }) => ({
        slug: brief.slug,
        direction: brief.direction,
        score: evaluation.overall,
        strengths: evaluation.strengths,
        weaknesses: evaluation.weaknesses,
      })),
  );
}

export async function planBriefs(seedPrompt: string, count: number, round: number): Promise<VariantBrief[]> {
  const config = await loadConfig();
  const used = await existingSlugs();
  const results: VariantBrief[] = [];
  const batchSize = Math.max(1, config.generation.variants_per_planning_batch);
  const prior = await topEvaluationContext();

  while (results.length < count) {
    const wanted = Math.min(batchSize, count - results.length);
    const output = await runPi({
      config,
      cwd: rootDir,
      model: config.agents.planner_model,
      prompt: `You are the art director for a portfolio design generator. Propose ${wanted} radically distinct, buildable static-site directions.
User steering prompt: ${seedPrompt}
Evolution round: ${round}
Top earlier results and feedback: ${prior}
Slugs already used or proposed: ${JSON.stringify([...used].slice(-250))}
Avoid repeating any earlier idea. Maximize variety across typography, composition, density, mood, color, and interaction while keeping a senior engineer's portfolio readable.
Return ONLY a JSON array. Each item must have: name, slug, direction, visualMotif, interactionIdea. Slugs are lowercase kebab-case.`,
    });
    const raw = plannedBriefsSchema.parse(extractJson<unknown>(output));
    for (const item of raw) {
      let slug = slugify(item.slug || item.name);
      if (!slug) slug = `variant-${round}-${results.length + 1}`;
      const base = slug;
      let suffix = 2;
      while (used.has(slug)) slug = `${base}-${suffix++}`;
      used.add(slug);
      results.push({ ...item, slug, round, seedPrompt });
      if (results.length === count) break;
    }
    if (raw.length === 0) throw new Error("Planner returned no briefs");
  }
  return results;
}
