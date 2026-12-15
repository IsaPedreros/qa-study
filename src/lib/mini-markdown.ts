/**
 * Tiny, safe Markdown subset for question text stored in JSON:
 * paragraphs (blank line), bullet lists ("- "), **bold**, *italic* and `code`.
 * All input is HTML-escaped first, so question files cannot inject markup.
 */
const escapeHtml = (s: string) =>
	s
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');

export function renderInline(text: string): string {
	return escapeHtml(text)
		.replace(/`([^`]+)`/g, '<code>$1</code>')
		.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
		.replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

export function renderBlocks(text: string): string {
	return text
		.trim()
		.split(/\n\s*\n/)
		.map((block) => {
			const lines = block.split('\n');
			if (lines.every((l) => l.trim().startsWith('- '))) {
				const items = lines.map((l) => `<li>${renderInline(l.trim().slice(2))}</li>`).join('');
				return `<ul>${items}</ul>`;
			}
			return `<p>${lines.map(renderInline).join('<br />')}</p>`;
		})
		.join('');
}
