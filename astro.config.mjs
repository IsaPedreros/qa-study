// @ts-check
import { existsSync, readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

/**
 * Sidebar group for a certification, built from src/data/certifications/<id>.json.
 * Only chapters that already have a content folder are listed.
 * @param {string} id
 */
function certificationSidebar(id) {
	const cert = JSON.parse(readFileSync(new URL(`./src/data/certifications/${id}.json`, import.meta.url), 'utf8'));
	const chapters = cert.chapters
		.filter((/** @type {{ slug: string }} */ c) =>
			existsSync(new URL(`./src/content/docs/${id}/${c.slug}`, import.meta.url)),
		)
		.map((/** @type {{ number: number; title: string; slug: string }} */ c) => ({
			label: `${c.number}. ${c.title}`,
			items: [{ autogenerate: { directory: `${id}/${c.slug}` } }],
		}));
	return {
		label: `${cert.shortName} v${cert.syllabus.version}`,
		items: [
			{ label: 'Overview & roadmap', slug: id },
			{ label: 'Syllabus coverage', slug: `${id}/coverage` },
			...chapters,
		],
	};
}

// https://astro.build/config
export default defineConfig({
	// Published as a GitHub Pages project site: https://isapedreros.github.io/qa-study/
	// Internal links in content must be relative (e.g. `ctfl/`) or use import.meta.env.BASE_URL.
	site: 'https://isapedreros.github.io',
	base: '/qa-study',
	integrations: [
		starlight({
			title: 'QA Study',
			description: 'Free study notes for software testing certifications, based on the official syllabi.',
			// English is the root locale (no /en/ prefix). Add `es: { label: 'Español', lang: 'es' }`
			// and a src/content/docs/es/ folder to publish a Spanish version later.
			defaultLocale: 'root',
			locales: {
				root: { label: 'English', lang: 'en' },
			},
			customCss: ['./src/styles/custom.css'],
			components: {
				// Adds lesson progress (✓ / counters) to the default sidebar
				Sidebar: './src/components/overrides/Sidebar.astro',
			},
			sidebar: [
				{ label: 'Home', slug: 'index' },
				certificationSidebar('ctfl'),
				{ label: 'Article digests', items: [{ autogenerate: { directory: 'digests' } }] },
				{ label: 'About & sources', slug: 'about' },
			],
		}),
	],
});
