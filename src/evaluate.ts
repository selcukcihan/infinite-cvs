import fs from "node:fs/promises";
import path from "node:path";
import { chromium, type BrowserContext } from "playwright";
import { evaluationResponseSchema } from "./agent-schema.js";
import { buildAll, listVariantSlugs } from "./build.js";
import { loadConfig } from "./config.js";
import { runPi } from "./pi.js";
import { loadProfile } from "./profile.js";
import { rootDir, screenshotsDir, variantsDir } from "./paths.js";
import { startServer } from "./server.js";
import type { Evaluation, VariantBrief } from "./types.js";
import { extractJson, mapLimit, readJson, writeJson } from "./util.js";

async function blockRemoteRequests(context: BrowserContext): Promise<void> {
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (["127.0.0.1", "localhost"].includes(url.hostname) || ["data:", "blob:"].includes(url.protocol)) await route.continue();
    else await route.abort("blockedbyclient");
  });
}

export async function evaluateVariants(onlySlugs?: string[]): Promise<Evaluation[]> {
  const config = await loadConfig();
  const profile = await loadProfile();
  await buildAll();
  await fs.mkdir(screenshotsDir, { recursive: true });
  const server = await startServer();
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
  } catch (error) {
    await server.close();
    throw new Error(`Chromium is not installed. Run: npx playwright install chromium\n${String(error)}`);
  }

  const all = await listVariantSlugs();
  const slugs = onlySlugs ? all.filter((slug) => onlySlugs.includes(slug)) : all;
  try {
    const results = await mapLimit(slugs, config.agents.concurrency, async (slug) => {
      const desktop = path.join(screenshotsDir, `${slug}-desktop.png`);
      const mobile = path.join(screenshotsDir, `${slug}-mobile.png`);
      for (const [file, viewport] of [
        [desktop, { width: 1440, height: 1000 }],
        [mobile, { width: 390, height: 844 }],
      ] as const) {
        const context = await browser.newContext({ viewport, colorScheme: "dark" });
        await blockRemoteRequests(context);
        const page = await context.newPage();
        await page.goto(`${server.url}/${encodeURIComponent(slug)}/`, { waitUntil: "networkidle" });
        await page.waitForTimeout(700);
        await page.screenshot({ path: file, fullPage: true });
        if (file === desktop) {
          await page.screenshot({ path: path.join(variantsDir, slug, "preview.jpg"), type: "jpeg", quality: 72 });
        }
        await context.close();
      }

      const brief = await readJson<VariantBrief>(path.join(variantsDir, slug, "brief.json"));
      const facts = {
        title: profile.basics.current_title,
        companies: profile.experience.map((item) => item.company),
        skills: profile.skills,
      };
      const response = await runPi({
        config,
        cwd: rootDir,
        model: config.agents.judge_model,
        files: [desktop, mobile],
        prompt: `You are a strict independent design jury. Rate this desktop and mobile portfolio against its brief.
Brief: ${JSON.stringify(brief)}
Ground-truth summary: ${JSON.stringify(facts)}
Score each dimension 0-100: visualImpact, readability, informationDesign, responsiveness, originality, professionalism. Overall must reflect the dimensions, with readability and professionalism weighted heavily. Penalize generic AI aesthetics, excessive effects, weak hierarchy, clipping, tiny text, and designs that obscure resume content.
Return ONLY JSON with: overall, dimensions, strengths (max 3), weaknesses (max 3), verdict (one sentence), recommendation (publish|revise|reject).`,
      });
      const parsed = evaluationResponseSchema.parse(extractJson<unknown>(response));
      const evaluation: Evaluation = {
        ...parsed,
        slug,
        overall: Math.max(0, Math.min(100, Math.round(parsed.overall))),
        evaluatedAt: new Date().toISOString(),
      };
      await writeJson(path.join(variantsDir, slug, "evaluation.json"), evaluation);
      console.log(`Rated ${slug}: ${evaluation.overall}/100`);
      return evaluation;
    });
    await buildAll();
    return results;
  } finally {
    await browser.close();
    await server.close();
  }
}
