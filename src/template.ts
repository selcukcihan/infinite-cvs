import nunjucks from "nunjucks";
import type { PublicProfile } from "./types.js";

export function renderTemplate(source: string, profile: PublicProfile): string {
  const environment = new nunjucks.Environment(undefined, {
    autoescape: true,
    throwOnUndefined: true,
    trimBlocks: true,
    lstripBlocks: true,
  });
  environment.addFilter("paragraphs", (value: string) =>
    value.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean),
  );
  return environment.renderString(source, {
    profile,
    assets: { profile_image: "/_assets/profile.png" },
  });
}
