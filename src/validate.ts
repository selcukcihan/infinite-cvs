import fs from "node:fs/promises";
import path from "node:path";
import { load as loadHtml } from "cheerio";
import { renderTemplate } from "./template.js";
import type { PublicProfile } from "./types.js";
import { pathExists } from "./util.js";
import { REQUIRED_VARIANT_FILES } from "./variant-files.js";

const limits: Record<string, number> = {
  "template.njk": 120_000,
  "styles.css": 180_000,
  "script.js": 60_000,
  "brief.json": 20_000,
};

const forbiddenScript = [
  /\bfetch\s*\(/i,
  /XMLHttpRequest/i,
  /WebSocket/i,
  /EventSource/i,
  /navigator\.sendBeacon/i,
  /document\.cookie/i,
  /localStorage|sessionStorage/i,
  /\beval\s*\(/i,
  /new\s+Function\s*\(/i,
  /document\.write/i,
];

export async function validateVariantSource(
  directory: string,
  profile: PublicProfile,
  options: { requireProfilePicture?: boolean } = {},
): Promise<string[]> {
  const issues: string[] = [];
  for (const file of REQUIRED_VARIANT_FILES) {
    const filePath = path.join(directory, file);
    if (!(await pathExists(filePath))) {
      issues.push(`Missing ${file}`);
      continue;
    }
    const stat = await fs.stat(filePath);
    if (stat.size > (limits[file] ?? 100_000)) issues.push(`${file} exceeds size limit`);
  }
  if (issues.some((issue) => issue.startsWith("Missing"))) return issues;

  const template = await fs.readFile(path.join(directory, "template.njk"), "utf8");
  const css = await fs.readFile(path.join(directory, "styles.css"), "utf8");
  const script = await fs.readFile(path.join(directory, "script.js"), "utf8");

  if (!template.includes("profile.basics.full_name")) issues.push("Template must render profile.basics.full_name");
  if (!template.includes("profile.experience")) issues.push("Template must loop over profile.experience");
  if (!template.includes("profile.education")) issues.push("Template must loop over profile.education");
  if (!template.includes("profile.certifications")) issues.push("Template must loop over profile.certifications");
  if (!template.includes("profile.skills")) issues.push("Template must loop over profile.skills");
  if (options.requireProfilePicture && !template.includes("assets.profile_image")) {
    issues.push("Template must render the shared profile picture");
  }
  if (/<style(?:\s|>)|<script(?![^>]*\bsrc\s*=)[^>]*>/i.test(template)) issues.push("Inline script/style elements are forbidden");
  if (/\sstyle\s*=/i.test(template)) issues.push("Inline style attributes are forbidden");
  if (/<form(?:\s|>)/i.test(template)) issues.push("Forms are forbidden");
  if (/(?:https?:)?\/\//i.test(css) || /@import/i.test(css)) issues.push("External CSS resources/imports are forbidden");
  for (const pattern of forbiddenScript) if (pattern.test(script)) issues.push(`Forbidden script capability: ${pattern}`);

  const generatedSource = `${template}\n${script}`.toLocaleLowerCase();
  const factsThatMustRemainDynamic = [
    profile.basics.full_name,
    profile.basics.current_title,
    profile.basics.email,
    ...profile.experience.map((item) => item.company),
  ];
  for (const fact of factsThatMustRemainDynamic) {
    if (generatedSource.includes(fact.toLocaleLowerCase())) issues.push(`Profile fact is hard-coded instead of templated: ${fact}`);
  }

  let html = "";
  try {
    html = renderTemplate(template, profile);
  } catch (error) {
    issues.push(`Template render failed: ${error instanceof Error ? error.message : String(error)}`);
    return issues;
  }

  const $ = loadHtml(html);
  if ($("html").attr("lang") === undefined) issues.push("HTML lang attribute is required");
  if ($('meta[name="viewport"]').length !== 1) issues.push("Exactly one viewport meta tag is required");
  if ($("title").text().trim().length === 0) issues.push("A non-empty title is required");
  if ($("h1").length !== 1) issues.push("Exactly one h1 is required");
  const portraits = $('img[src="/_assets/profile.png"]');
  if (options.requireProfilePicture && portraits.length < 1) {
    issues.push("Rendered page must include the shared profile picture");
  }
  portraits.each((_, element) => {
    const alt = $(element).attr("alt") ?? "";
    if (!alt.toLocaleLowerCase().includes(profile.basics.full_name.toLocaleLowerCase())) {
      issues.push("Profile picture alt text must identify the profile owner");
    }
  });
  if ($('link[rel="stylesheet"][href="./styles.css"]').length !== 1) issues.push("Must link ./styles.css");
  if ($('script[src="./script.js"][defer]').length !== 1) issues.push("Must load ./script.js with defer");
  $("script[src],link[href],img[src]").each((_, element) => {
    const value = $(element).attr("src") ?? $(element).attr("href") ?? "";
    if (/^(?:https?:)?\/\//i.test(value)) issues.push(`External asset is forbidden: ${value}`);
  });
  const allowedLinks = new Set([
    `mailto:${profile.basics.email}`,
    `https://${profile.basics.url.replace(/^https?:\/\//, "")}`,
    `http://${profile.basics.url.replace(/^https?:\/\//, "")}`,
    ...profile.experience.flatMap((item) => item.url ? [item.url] : []),
  ]);
  $("a[href]").each((_, element) => {
    const href = $(element).attr("href") ?? "";
    if (/^(?:https?:|mailto:)/i.test(href) && !allowedLinks.has(href)) issues.push(`Link is not present in public profile data: ${href}`);
    if (/^(?:javascript:|data:)/i.test(href)) issues.push(`Unsafe link protocol: ${href}`);
  });
  $('a[target="_blank"]').each((_, element) => {
    const rel = $(element).attr("rel") ?? "";
    if (!rel.includes("noopener") || !rel.includes("noreferrer")) issues.push("New-tab links require noopener noreferrer");
  });

  const visible = $("body").text().replace(/\s+/g, " ").toLocaleLowerCase();
  const requiredText = [
    profile.basics.full_name,
    ...profile.experience.map((item) => item.company),
    ...profile.education.map((item) => item.institution),
    ...profile.certifications.map((item) => item.name),
    ...profile.skills,
  ];
  for (const value of requiredText) {
    if (!visible.includes(value.toLocaleLowerCase())) issues.push(`Rendered page omits required profile value: ${value}`);
  }
  return [...new Set(issues)];
}
