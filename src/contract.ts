export const TEMPLATE_CONTRACT = `
Create exactly these files in the current directory:
- template.njk: a complete HTML document
- styles.css: all styling, with no imports
- script.js: optional progressive enhancement; it may be empty
- brief.json: preserve the supplied brief exactly

Data rules:
- Personal facts and resume content must come only from the Nunjucks variable named profile.
- Do not hard-code claims, employers, dates, technologies, testimonials, contact details, or social links.
- Available fields: profile.basics.{full_name,current_title,email,url}, profile.summary,
  profile.experience[], profile.education[], profile.certifications[], profile.skills[], profile.references[].
- The portrait URL is available as assets.profile_image. Include it prominently as an img, with alt text using profile.basics.full_name.
- Use Nunjucks loops and conditionals. Split summary paragraphs with: profile.summary | paragraphs.
- Show every experience, education item, certification, and skill. Testimonials are optional.

Static-site rules:
- template.njk must link ./styles.css and defer ./script.js.
- No frameworks, package dependencies, external fonts/assets, inline style/script, forms, network calls, tracking,
  cookies, local/session storage, eval, or fabricated links.
- Use semantic HTML, one h1, keyboard-visible focus, responsive layouts, and prefers-reduced-motion.
- It must remain useful with JavaScript disabled. Animation is enhancement only.
- Links opening a new tab need rel="noopener noreferrer".
- Make the design genuinely distinctive rather than a generic card grid.
`;
