import path from "node:path";

export const rootDir = process.cwd();
export const variantsDir = path.join(rootDir, "variants");
export const distDir = path.join(rootDir, "dist");
export const artifactsDir = path.join(rootDir, "artifacts");
export const screenshotsDir = path.join(artifactsDir, "screenshots");
export const stagingDir = path.join(rootDir, ".staging");
export const configPath = path.join(rootDir, "infinite-cvs.config.yaml");
