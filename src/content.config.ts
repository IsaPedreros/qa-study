import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

const kLevel = z.enum(['K1', 'K2', 'K3', 'K4']);
const optionKey = z.enum(['a', 'b', 'c', 'd', 'e']);

/**
 * Lesson metadata in the frontmatter of every lesson page.
 * `los` must reference learning objectives from src/data/certifications/<certification>.json.
 */
const lessonSchema = z.object({
	certification: z.string(),
	number: z.number().int().positive(),
	chapter: z.number().int().positive(),
	los: z.array(z.string().regex(/^[A-Z]+-\d+\.\d+\.\d+$/)).min(1),
	/** Exact syllabus sections covered (e.g. ["4.1", "4.2.1"]). Defaults to the sections of the LOs. */
	sections: z.array(z.string()).optional(),
	minutes: z.number().int().positive(),
	keywords: z.array(z.string()).default([]),
});

/**
 * Article digest metadata (frontmatter of pages under src/content/docs/digests/).
 * Digests are short learning notes about community articles (blog posts, X articles…):
 * unofficial sources, so every digest states its freshness and credits the original.
 */
const digestSchema = z.object({
	source: z.object({
		title: z.string(),
		author: z.string(),
		handle: z.string().optional(),
		platform: z.string(),
		url: z.url(),
		published: z.coerce.date(),
	}),
	/** Minutes to read the original vs. this digest. */
	readingMinutes: z.object({ original: z.number().positive(), digest: z.number().positive() }),
	/** One or two sentences: what the article is really about. */
	tldr: z.string(),
	forWho: z.array(z.string()).min(1),
	notFor: z.array(z.string()).default([]),
	/** What the reader will take away (3–5 items). */
	takeaways: z.array(z.string()).min(1),
	/** Freshness check: is the content still valid today? */
	status: z.enum(['current', 'partly-outdated', 'outdated']),
	checked: z.coerce.date(),
	statusNote: z.string(),
	topics: z.array(z.string()).default([]),
});

const question = z
	.object({
		id: z.string(),
		/** Certification questions: the learning objective. */
		lo: z.string().optional(),
		/** Digest questions: the number of the key idea the question checks. */
		idea: z.number().int().positive().optional(),
		k: kLevel.optional(),
		stem: z.string(),
		options: z.partialRecord(optionKey, z.string()),
		answer: z.array(optionKey).min(1),
		rationale: z.partialRecord(optionKey, z.string()),
	})
	.superRefine((q, ctx) => {
		const keys = Object.keys(q.options);
		if (!q.lo && !q.idea) {
			ctx.addIssue({ code: 'custom', message: `${q.id}: needs "lo" (certification) or "idea" (digest)` });
		}
		if (keys.length < 3) {
			ctx.addIssue({ code: 'custom', message: `${q.id}: needs at least 3 options` });
		}
		for (const a of q.answer) {
			if (!keys.includes(a)) {
				ctx.addIssue({ code: 'custom', message: `${q.id}: answer "${a}" is not an option` });
			}
		}
		for (const key of keys) {
			if (!q.rationale[key as keyof typeof q.rationale]) {
				ctx.addIssue({ code: 'custom', message: `${q.id}: missing rationale for option "${key}"` });
			}
		}
	});

export const collections = {
	docs: defineCollection({
		loader: docsLoader(),
		schema: docsSchema({
			extend: z.object({ lesson: lessonSchema.optional(), digest: digestSchema.optional() }),
		}),
	}),
	/**
	 * One JSON file per lesson or digest:
	 * - src/data/questions/<certification>/lesson-<n>.json  (certification + lesson)
	 * - src/data/questions/digests/<slug>.json               (digest)
	 */
	questions: defineCollection({
		loader: glob({ pattern: '**/*.json', base: './src/data/questions' }),
		schema: z
			.object({
				certification: z.string().optional(),
				lesson: z.number().int().positive().optional(),
				digest: z.string().optional(),
				questions: z.array(question).min(1),
			})
			.refine((s) => Boolean(s.digest) || (Boolean(s.certification) && Boolean(s.lesson)), {
				message: 'A question set needs either "digest" or both "certification" and "lesson"',
			}),
	}),
};
