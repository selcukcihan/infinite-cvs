import fs from "node:fs/promises";
import path from "node:path";
import { planBriefs } from "./briefs.js";
import { loadConfig } from "./config.js";
import { TEMPLATE_CONTRACT } from "./contract.js";
import { runPi } from "./pi.js";
import { loadProfile } from "./profile.js";
import { stagingDir, variantsDir } from "./paths.js";
import type { VariantBrief } from "./types.js";
import { mapLimit, writeJson } from "./util.js";
import { validateVariantSource } from "./validate.js";
import { REQUIRED_VARIANT_FILES } from "./variant-files.js";

async function generateOne(brief: VariantBrief): Promise<string> {
  const config = await loadConfig();
  const profile = await loadProfile();
  const workspace = path.join(stagingDir, brief.slug);
  await fs.rm(workspace, { recursive: true, force: true });
  await fs.mkdir(workspace, { recursive: true });
  await writeJson(path.join(workspace, "profile.json"), profile);
  await writeJson(path.join(workspace, "brief.json"), brief);

  let feedback = "";
  for (let attempt = 0; attempt <= config.generation.retries; attempt++) {
    await runPi({
      config,
      cwd: workspace,
      model: config.agents.generator_model,
      tools: ["read", "write", "edit"],
      prompt: `You are an autonomous award-caliber web designer. Build the variant described in brief.json. Read profile.json to understand the data shape, but use template variables rather than copying its facts.

${TEMPLATE_CONTRACT}

${feedback ? `Your previous attempt failed validation. Fix every issue:\n${feedback}` : "Implement the files now. Do not just explain your work."}`,
    });

    await writeJson(path.join(workspace, "brief.json"), brief);
    const issues = await validateVariantSource(workspace, profile, { requireProfilePicture: true });
    if (issues.length === 0) {
      const destination = path.join(variantsDir, brief.slug);
      await fs.rm(destination, { recursive: true, force: true });
      await fs.mkdir(destination, { recursive: true });
      await Promise.all(REQUIRED_VARIANT_FILES.map((file) => fs.copyFile(path.join(workspace, file), path.join(destination, file))));
      console.log(`Generated ${brief.slug}`);
      return brief.slug;
    }
    feedback = issues.map((issue) => `- ${issue}`).join("\n");
  }
  throw new Error(`${brief.slug} failed validation after retries:\n${feedback}`);
}

export async function generateVariants(seedPrompt: string, count: number, round: number): Promise<string[]> {
  const config = await loadConfig();
  const briefs = await planBriefs(seedPrompt, count, round);
  await fs.mkdir(variantsDir, { recursive: true });
  return mapLimit(briefs, config.agents.concurrency, generateOne);
}
