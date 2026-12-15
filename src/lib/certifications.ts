import ctfl from '../data/certifications/ctfl.json';

export type KLevel = 'K1' | 'K2' | 'K3' | 'K4';

export interface LearningObjective {
	id: string;
	k: KLevel;
	section: string;
	text: string;
}

export interface Chapter {
	number: number;
	title: string;
	slug: string;
	minutes: number;
	examQuestions: { total: number } & Partial<Record<KLevel, number>>;
	keywords: string[];
}

export interface PlannedLesson {
	number: number;
	chapter: number;
	title: string;
	los: string[];
}

export interface Certification {
	id: string;
	name: string;
	shortName: string;
	syllabus: { version: string; date: string; url: string; minimumInstructionMinutes: number };
	exam: {
		source: string;
		questions: number;
		points: number;
		passScore: number;
		passPercent: number;
		minutes: number;
		minutesNonNative: number;
		byKLevel: Partial<Record<KLevel, number>>;
	};
	chapters: Chapter[];
	learningObjectives: LearningObjective[];
	lessons: PlannedLesson[];
}

const registry: Record<string, Certification> = {
	ctfl: ctfl as Certification,
};

export function getCertification(id: string): Certification {
	const cert = registry[id];
	if (!cert) throw new Error(`Unknown certification "${id}"`);
	return cert;
}

export function getLearningObjective(certId: string, loId: string): LearningObjective {
	const lo = getCertification(certId).learningObjectives.find((l) => l.id === loId);
	if (!lo) throw new Error(`Unknown learning objective "${loId}" in "${certId}"`);
	return lo;
}

export function getChapter(certId: string, number: number): Chapter {
	const chapter = getCertification(certId).chapters.find((c) => c.number === number);
	if (!chapter) throw new Error(`Unknown chapter ${number} in "${certId}"`);
	return chapter;
}

/** Key used in localStorage for lesson completion. Versioned so the format can change later. */
export const progressStorageKey = (certId: string) => `qa-study:v1:progress:${certId}`;
export const quizStorageKey = (setId: string) => `qa-study:v1:quiz:${setId}`;
