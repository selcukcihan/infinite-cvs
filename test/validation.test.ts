import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadProfile } from "../src/profile.js";
import { validateVariantSource } from "../src/validate.js";

describe("public profile and baseline", () => {
  it("projects away private source fields", async () => {
    const profile = await loadProfile();
    expect(profile).not.toHaveProperty("career_preferences");
    expect(profile).not.toHaveProperty("generation_preferences");
    expect(profile.references[0]).not.toHaveProperty("contact");
    expect(profile.references[0]).not.toHaveProperty("fullTestimonial");
  });

  it("passes source validation", async () => {
    const profile = await loadProfile();
    await expect(validateVariantSource(path.join(process.cwd(), "variants", "baseline"), profile)).resolves.toEqual([]);
  });

  it("requires portraits for new generations without invalidating legacy variants", async () => {
    const profile = await loadProfile();
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), "infinite-cvs-"));
    await fs.cp(path.join(process.cwd(), "variants", "baseline"), directory, { recursive: true });
    const templatePath = path.join(directory, "template.njk");
    const template = await fs.readFile(templatePath, "utf8");
    await fs.writeFile(templatePath, template.replace(/\s*<img class="portrait"[^>]+>/, ""));
    await expect(validateVariantSource(directory, profile)).resolves.toEqual([]);
    const issues = await validateVariantSource(directory, profile, { requireProfilePicture: true });
    expect(issues).toContain("Template must render the shared profile picture");
    await fs.rm(directory, { recursive: true, force: true });
  });
});
