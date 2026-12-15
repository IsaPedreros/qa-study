# QA Study — project conventions

Free, non-commercial study notes for software testing certifications (Astro + Starlight).
Everything in the repository (code, content, file names, commits) is written in **English**.

## Source of truth

- The official syllabus PDF in `sources/` is the **only** source of truth for content. Do not use memory, older syllabus versions or other study material.
- `src/data/certifications/<id>.json` holds the LOs, K-levels, exam structure and the lesson plan. Every lesson and question must reference LOs that exist there.
- Statements that go beyond the syllabus (good practices, derived reasoning) must be labelled as such in the page.

## Copyright rules

- Write in our own words. Quote only LO statements and short extracts.
- Practice questions and examples must be **original**. Never copy questions from official or sample exams.
- Do not call the site a "course" or "training" (that is reserved for accredited training providers). Use "study guide", "study notes" or "lesson".
- Keep the "not affiliated with ISTQB®" notice and the author acknowledgement on the About page.
- Never commit the files in `sources/`.

## Lesson structure

Every lesson page (`src/content/docs/<cert>/chapter-<n>/<NN>-<slug>.mdx`) has `lesson` frontmatter (see `src/content.config.ts`) and these sections, in order:

1. `<LessonHeader />` (rendered from frontmatter)
2. `## In a nutshell`: plain-language summary, no jargon overload (not "Overview": Starlight already uses that label for the top of the page in the table of contents)
3. One section per syllabus section. **Headings that come from the syllabus start with the syllabus number**, at the matching depth (`## 1.1 What is testing?`, `### 1.1.1 Test objectives`). Support headings (In a nutshell, Worked examples, Key takeaways, Practice questions, and helper `###`/`####` sub-headings that are not syllabus sections) have **no** number. This makes syllabus content easy to tell apart from page support content. Inside: keywords in **bold**, comparison tables, `:::caution[Exam pitfall…]` boxes
4. `## Worked examples` (required for K3 LOs, using `<Steps>`)
5. `## Key takeaways`
6. `## Practice questions` with `<Quiz set="<cert>/lesson-<n>" />`
7. `<LessonComplete />`

## Practice questions

- File: `src/data/questions/<cert>/lesson-<n>.json`. The schema is validated at build time.
- At least 1 question per LO and at least 3 per K3 LO. Aim for 4–8 per lesson.
- Exam style: options a–d (a–e for "select TWO"), one clearly correct answer, a rationale for **every** option that explains why it is right or wrong according to the syllabus.
- `k` is the cognitive level of the question itself, which may be lower than the LO's level.
- Write options in any order: the Quiz shows them in a deterministic shuffled order that spreads correct answers evenly over a–d within each lesson (`src/lib/option-order.ts`). Option sets that are single numeric values ("60%", "8 ± 2 person-days") keep their authored order, so write those in **ascending** order.
- Never refer to another option by its letter in a rationale (letters change with the display order).
- Only ask what the syllabus text supports. If the syllabus only *names* something (e.g., the forms of acceptance testing), don't ask about details it doesn't describe.

## Article digests

Short study notes about community articles (blog posts, X articles…), in `src/content/docs/digests/<slug>.mdx` with `digest` frontmatter (schema in `src/content.config.ts`). They are **unofficial sources**, so:

- The page starts with `<DigestVerdict />` ("Should you read it?"): TL;DR, who it is for / not for, takeaways, reading times and a **freshness status** (`current` / `partly-outdated` / `outdated`) with the date it was checked and why.
- Sections, in order: `## In a nutshell` → `## Key ideas` (numbered `### 1. …` in the article's own order, so each idea can be traced back to the original) → `## Concepts` (optional) → `## Fact check` (what holds up, what is opinion, what changed since publication; verify claims against primary sources, never from memory) → `## Check yourself` (`<Quiz set="digests/<slug>" />`, 3–5 questions with `idea` instead of `lo`) → `<DigestSource />`.
- Publishing: a digest summarizes someone else's work. By default, until its author agrees to publication it stays `draft: true` (built in dev, excluded from the public site) **and** its `.mdx` and question `.json` are listed in `.gitignore` (kept out of the public repository). The repository owner may decide to publish one anyway; then the credit line (`<DigestVerdict />`), `<DigestSource />` and the removal policy on the About page must stay in place.
- Copyright: write everything in our own words. Never copy the article's text, images or code at length; short quotes only, attributed. Always link the original and credit the author (`<DigestSource />`). Keep source texts in `sources/digests/` (git-ignored).

## MDX gotchas

- Curly braces are JavaScript expressions in MDX: write `Basic, Premium` instead of `{Basic}`.
- Leave a blank line between the `import` block and the first component/heading.
- Inline SVG attributes are written to HTML as-is: use **kebab-case** (`stroke-width`, `marker-end`, `text-anchor`, `font-size`), not React camelCase. `style` must be an object: `style={{ margin: '1rem 0' }}`. Use `currentColor` so diagrams work in light and dark mode.

## Development

Requires Node >= 22.23.4 (`.nvmrc`). Start the dev server with `npm run dev`. Always run `npm run build` before committing: it fails on invalid question files.

Astro docs: https://docs.astro.build · Starlight docs: https://starlight.astro.build
