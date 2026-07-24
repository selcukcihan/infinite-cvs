import fs from "node:fs/promises";
import path from "node:path";
import { loadConfig } from "./config.js";
import { distDir, rootDir, screenshotsDir, variantsDir } from "./paths.js";
import { loadProfile } from "./profile.js";
import { renderTemplate } from "./template.js";
import type { Evaluation, VariantBrief } from "./types.js";
import { pathExists, readJson } from "./util.js";
import { validateVariantSource } from "./validate.js";

function escapeHtml(value: string): string {
  return value.replace(/[&<>\"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[character] as string);
}

export async function listVariantSlugs(): Promise<string[]> {
  if (!(await pathExists(variantsDir))) return [];
  const entries = await fs.readdir(variantsDir, { withFileTypes: true });
  return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
}

export async function buildAll(): Promise<void> {
  const config = await loadConfig();
  const profile = await loadProfile();
  await fs.rm(distDir, { recursive: true, force: true });
  await fs.mkdir(path.join(distDir, "_assets"), { recursive: true });
  await fs.copyFile(path.join(rootDir, "assets", "profile.png"), path.join(distDir, "_assets", "profile.png"));
  const cards: string[] = [];

  for (const slug of await listVariantSlugs()) {
    const source = path.join(variantsDir, slug);
    const issues = await validateVariantSource(source, profile);
    if (issues.length > 0) throw new Error(`${slug} is invalid:\n${issues.map((item) => `- ${item}`).join("\n")}`);
    const output = path.join(distDir, slug);
    await fs.mkdir(output, { recursive: true });
    const template = await fs.readFile(path.join(source, "template.njk"), "utf8");
    await fs.writeFile(path.join(output, "index.html"), renderTemplate(template, profile));
    await Promise.all(["styles.css", "script.js"].map((file) => fs.copyFile(path.join(source, file), path.join(output, file))));
    const brief = await readJson<VariantBrief>(path.join(source, "brief.json"));
    const evaluationPath = path.join(source, "evaluation.json");
    const evaluation = (await pathExists(evaluationPath)) ? await readJson<Evaluation>(evaluationPath) : null;
    const persistedPreview = path.join(source, "preview.jpg");
    const artifactPreview = path.join(screenshotsDir, `${slug}-desktop.png`);
    const hasPersistedPreview = await pathExists(persistedPreview);
    const preview = hasPersistedPreview ? persistedPreview : artifactPreview;
    let image = "";
    if (await pathExists(preview)) {
      const extension = hasPersistedPreview ? "jpg" : "png";
      const target = path.join(distDir, "_previews", `${slug}.${extension}`);
      await fs.mkdir(path.dirname(target), { recursive: true });
      await fs.copyFile(preview, target);
      image = `<img src="./_previews/${encodeURIComponent(slug)}.${extension}" alt="Preview of ${escapeHtml(brief.name)}" loading="lazy">`;
    }
    cards.push(`<article><a href="./${encodeURIComponent(slug)}/">${image}<div><h2>${escapeHtml(brief.name)}</h2><p>${escapeHtml(brief.direction)}</p>${evaluation ? `<strong>${evaluation.overall}/100 · ${evaluation.recommendation}</strong>` : "<strong>Not rated</strong>"}</div></a></article>`);
  }

  await fs.writeFile(path.join(distDir, "index.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Infinite CVs — Selçuk Cihan</title><link rel="stylesheet" href="./gallery.css"></head><body><header><p>Design explorations for</p><h1>Selçuk Cihan</h1><span>${cards.length} generated portfolios</span></header><main>${cards.join("\n") || "<p>No variants yet. Run the generator.</p>"}</main><footer>Static variants generated from a single structured profile.</footer></body></html>`);
  await fs.writeFile(path.join(distDir, "gallery.css"), `:root{font-family:Inter,ui-sans-serif,system-ui,sans-serif;color:#e8e8ec;background:#0b0b0e}*{box-sizing:border-box}body{margin:0;max-width:1500px;padding:5vw;margin:auto}header{margin-bottom:4rem}header p,header span,footer{color:#92929d}h1{font-size:clamp(3rem,9vw,8rem);line-height:.85;margin:.15em 0}.cards{}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:1.2rem}article{background:#17171d;border:1px solid #292932;border-radius:14px;overflow:hidden}article a{color:inherit;text-decoration:none;display:block;height:100%}article a:focus-visible{outline:3px solid #b6ff5c;outline-offset:4px}article img{width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top}article div{padding:1.2rem}h2{margin:0 0 .6rem}article p{color:#b2b2bc;line-height:1.5}strong{color:#b6ff5c}footer{margin-top:5rem}`);
  await fs.writeFile(path.join(distDir, "_headers"), `/*\n  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'\n  Referrer-Policy: no-referrer\n  X-Content-Type-Options: nosniff\n\n/_previews/*\n  Cache-Control: public, max-age=31536000, immutable\n`);
  console.log(`Built ${cards.length} variants for ${config.site.base_url}`);
}
