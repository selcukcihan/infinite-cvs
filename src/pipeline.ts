import { buildAll } from "./build.js";
import { evaluateVariants } from "./evaluate.js";
import { generateVariants } from "./generate.js";

export async function runPipeline(seedPrompt: string, count: number, rounds: number): Promise<void> {
  for (let round = 1; round <= rounds; round++) {
    console.log(`\nRound ${round}/${rounds}`);
    const slugs = await generateVariants(seedPrompt, count, round);
    await buildAll();
    const ratings = await evaluateVariants(slugs);
    const average = ratings.reduce((sum, item) => sum + item.overall, 0) / Math.max(1, ratings.length);
    console.log(`Round ${round} average: ${average.toFixed(1)}/100`);
  }
}
