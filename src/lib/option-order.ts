/**
 * Display order of the options of a practice question.
 *
 * Authors naturally tend to put the correct answer in the same position (often "b").
 * To avoid giving that pattern away, options are shown in a pseudo-random order that is
 * DETERMINISTIC per question id: the same question always shows the same order, on every
 * visit and every build. Displayed letters (a, b, c…) follow the display order; the
 * original keys from the JSON are kept internally for answers and stored progress.
 *
 * Numeric option sets (e.g. "50%", "60%" or "3", "4", "9") keep their authored
 * (ascending) order, as in the real exam.
 */

/** FNV-1a 32-bit hash of a string. */
function hash(text: string): number {
	let h = 2166136261;
	for (let i = 0; i < text.length; i++) {
		h ^= text.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return h >>> 0;
}

/** Small deterministic PRNG (mulberry32). */
function prng(seed: number): () => number {
	let a = seed;
	return () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/**
 * A single numeric value, optionally with a unit or a ± error: "60%", "4", "2,700 person-days",
 * "8 ± 2 person-days". Lists of values ("0, 1, 20, 21") are not numeric options.
 */
const isNumericOption = (text: string) => /^[-−]?\d[\d.,]*\s?%?(\s*±\s*\d+)?(\s+[a-zA-Z-]+)?$/.test(text.trim());

export interface DisplayedOption {
	/** Original key in the question JSON (used for answers and saved progress). */
	key: string;
	/** Letter shown to the reader, based on the display position. */
	label: string;
	text: string;
}

function shuffle<T>(items: T[], random: () => number): T[] {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

/**
 * Target display position of the correct answer for each question of a set, so that
 * correct answers are spread evenly over a, b, c, d within a lesson (shuffled blocks of 4).
 */
export function targetPositions(setId: string, count: number): number[] {
	const random = prng(hash(setId));
	const positions: number[] = [];
	while (positions.length < count) positions.push(...shuffle([0, 1, 2, 3], random));
	return positions.slice(0, count);
}

export function displayOrder(
	questionId: string,
	options: Record<string, string | undefined>,
	answer: string[] = [],
	targetIndex?: number,
): DisplayedOption[] {
	const entries = Object.entries(options).filter((e): e is [string, string] => typeof e[1] === 'string');
	let ordered = [...entries];
	if (!entries.every(([, text]) => isNumericOption(text))) {
		const random = prng(hash(questionId));
		if (answer.length === 1 && targetIndex !== undefined) {
			// Single-answer question: place the correct option at the target position
			const correct = entries.find(([key]) => key === answer[0])!;
			const others = shuffle(entries.filter(([key]) => key !== answer[0]), random);
			const index = Math.min(targetIndex, others.length);
			ordered = [...others.slice(0, index), correct, ...others.slice(index)];
		} else {
			ordered = shuffle(entries, random);
		}
	}
	const letters = 'abcdefgh';
	return ordered.map(([key, text], i) => ({ key, label: letters[i], text }));
}
