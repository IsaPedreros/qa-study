# QA Study

Free, syllabus-based study notes for software testing certifications, built with [Astro](https://astro.build) + [Starlight](https://starlight.astro.build).

**Live site:** https://isapedreros.github.io/qa-study/ (published automatically from `main` by `.github/workflows/deploy.yml`).

The first study guide covers the **ISTQB® Certified Tester Foundation Level (CTFL) v4.0.1** in 24 lessons. Each lesson has an overview, a deep dive, worked examples (for K3 objectives) and practice questions with a rationale for every option.

> Independent, non-commercial project. Not affiliated with or endorsed by the ISTQB®.

## Requirements

- Node.js **22.23.4 or later** (see `.nvmrc`). With nvm for Windows: `nvm install 22.23.5`, then `nvm use 22.23.5`.

## Commands

| Command | Action |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start the dev server at `http://localhost:4321` |
| `npm run build` | Build the static site to `./dist/` (also validates all question files) |
| `npm run preview` | Preview the production build locally |

## Project structure

```
src/
  content/docs/            Pages (MDX). One folder per certification, one folder per chapter.
    ctfl/chapter-4/11-….mdx
  data/
    certifications/ctfl.json   Source of truth: syllabus LOs, exam structure, lesson plan
    questions/ctfl/lesson-N.json  Practice questions of lesson N (schema in src/content.config.ts)
  components/              LessonHeader, Quiz, LessonComplete, LessonRoadmap, SyllabusCoverage
  lib/                     Helpers (certification data, mini Markdown for questions)
sources/                   Official PDFs (git-ignored, see sources/README.md)
```

See [AGENTS.md](AGENTS.md) for the content conventions.
