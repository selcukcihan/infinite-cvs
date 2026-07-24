# Infinite CVs

An evolutionary generator for static portfolio sites. Pi agents propose distinct design briefs and create constrained Nunjucks/CSS/JS themes. Playwright captures desktop/mobile renders, then an independent Pi agent scores each variant. All profile content is rendered from `candidate-profile.yaml` at build time.

## Setup

```bash
npm install
npx playwright install chromium
npm run profile:sync
```

Pi must already be authenticated (`pi`, then `/login`). By default the pipeline uses Pi's configured model. Set separate planner, generator, and multimodal judge models in `infinite-cvs.config.yaml` if desired.

## Generate and judge

```bash
npm run run -- \
  --prompt "professional, fun, nerdy, artistic, and restrained; maximize variety" \
  --count 10 \
  --rounds 3
```

This produces 30 variants. Each round uses ratings from earlier rounds as creative feedback while explicitly avoiding repetition. Control cost first with `--count 2 --rounds 1`.

Individual stages:

```bash
npm run generate -- --prompt "editorial Swiss design" --count 5
npm run evaluate
npm run build
npm run dev
```

Source themes live under `variants/<slug>/`; deployable output lives under `dist/<slug>/`. The portrait in `assets/profile.png` is deployed once at `/_assets/profile.png` and is available to every template. Generated pages cannot access private reference contacts, full recommendation letters, career terms, or generation preferences.

## Cloudflare Pages

Create one Pages project, set the output directory to `dist`, and attach `resume.selcukcihan.com` as its custom domain. For direct upload:

```bash
npx wrangler login
npm run deploy
```

Every valid variant is then available at `https://resume.selcukcihan.com/<slug>/`.

## Safety and quality gates

- Templates receive a public projection of the YAML, not raw private fields.
- No external assets, network calls, tracking, storage, forms, inline scripts, or inline CSS.
- Build validation requires semantic/responsive basics and complete core resume content.
- Browser rendering blocks remote requests and production uses a restrictive CSP.
- Failed generations are returned to the builder agent for automatic repair.

Pi builder processes receive only `read`, `write`, and `edit`, but those are not an OS sandbox. The default workflow is appropriate for your own trusted prompts/profile; run the generator inside a container or Cloudflare Sandbox before accepting untrusted third-party input.
