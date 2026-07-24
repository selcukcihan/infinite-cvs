import { describe, expect, it } from "vitest";
import { extractJson, slugify } from "../src/util.js";

describe("utilities", () => {
  it("creates safe slugs", () => expect(slugify("Nerdy / Terminal ✨")).toBe("nerdy-terminal"));
  it("extracts fenced JSON", () => expect(extractJson<{ ok: boolean }>("```json\n{\"ok\":true}\n```")).toEqual({ ok: true }));
});
