import fs from "node:fs/promises";
import YAML from "yaml";
import { configPath } from "./paths.js";
import type { AppConfig } from "./types.js";

export async function loadConfig(): Promise<AppConfig> {
  return YAML.parse(await fs.readFile(configPath, "utf8")) as AppConfig;
}
