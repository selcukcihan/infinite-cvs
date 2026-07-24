import { describe, expect, it } from "vitest";
import { renderTemplate } from "../src/template.js";
import type { PublicProfile } from "../src/types.js";

const profile = {
  schema_version: 1,
  basics: { full_name: "A & B", current_title: "Engineer", email: "a@example.com", url: "example.com" },
  summary: "First.\n\nSecond.",
  experience: [], education: [], certifications: [], skills: [], references: [],
} satisfies PublicProfile;

describe("template rendering", () => {
  it("autoescapes data and provides paragraph splitting", () => {
    const html = renderTemplate("{{ profile.basics.full_name }}:{% for p in profile.summary | paragraphs %}[{{ p }}]{% endfor %}", profile);
    expect(html).toBe("A &amp; B:[First.][Second.]");
  });
});
