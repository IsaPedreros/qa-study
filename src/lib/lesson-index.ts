import { getCollection } from 'astro:content';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Published lesson pages of a certification, keyed by lesson number. */
export async function getPublishedLessons(certId: string) {
	const entries = await getCollection('docs', (e) => e.data.lesson?.certification === certId);
	return new Map(
		entries.map((e) => [e.data.lesson!.number, { href: `${base}/${e.id}/`, entry: e }] as const),
	);
}

/** Question count per learning objective for a certification. */
export async function getQuestionCountByLo(certId: string) {
	const sets = await getCollection('questions', (s) => s.data.certification === certId);
	const counts = new Map<string, number>();
	for (const set of sets) {
		for (const q of set.data.questions) {
			if (q.lo) counts.set(q.lo, (counts.get(q.lo) ?? 0) + 1);
		}
	}
	return counts;
}
