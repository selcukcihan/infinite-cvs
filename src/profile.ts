import fs from "node:fs/promises";
import path from "node:path";
import YAML from "yaml";
import { loadConfig } from "./config.js";
import { rootDir } from "./paths.js";
import type { CandidateProfile, PublicProfile } from "./types.js";

export async function syncProfile(): Promise<void> {
  const config = await loadConfig();
  const response = await fetch(config.profile.source);
  if (!response.ok) throw new Error(`Profile download failed: ${response.status} ${response.statusText}`);
  const body = await response.text();
  YAML.parse(body);
  await fs.writeFile(path.join(rootDir, config.profile.local), body);
  console.log(`Synced ${config.profile.local}`);
}

export async function loadProfile(): Promise<PublicProfile> {
  const config = await loadConfig();
  const raw = YAML.parse(await fs.readFile(path.join(rootDir, config.profile.local), "utf8")) as CandidateProfile & {
    references?: Array<CandidateProfile["references"][number] & { contact?: string; fullTestimonial?: string }>;
  };

  // Explicit projection: generated sites cannot see private reference contacts,
  // long letters, career preferences, rates, or generation instructions.
  return {
    schema_version: raw.schema_version,
    basics: raw.basics,
    summary: raw.summary,
    experience: raw.experience ?? [],
    education: raw.education ?? [],
    certifications: raw.certifications ?? [],
    skills: raw.skills ?? [],
    references: (raw.references ?? []).map(({ name, title, testimonial }) => ({ name, title, testimonial })),
  };
}
