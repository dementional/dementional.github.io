const KEYWORDS = new Set([
	"and", "break", "continue", "do", "else", "elseif", "end", "false", "for", "function", "if", "in",
	"local", "nil", "not", "or", "repeat", "return", "then", "true", "until", "while", "const", "type", "export"
]);

const TYPES = new Set(["string", "number", "boolean", "any", "never", "unknown"]);

const TOKEN_PATTERN = /(--[^\n]*)|("(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)|(\b\d[\d_]*(?:\.\d+)?(?:e-?\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)(?=(\s*\())?/g;
const CONST_PATTERN = /^[A-Z][A-Z0-9_]+$/;
const TYPE_PATTERN = /^[A-Z]/;

const Highlight = {};

Highlight.getKind = function (match) {
	const [, comment, string, number, word, call] = match;

	if (comment) return "comment";
	if (string) return "string";
	if (number) return "number";

	if (KEYWORDS.has(word)) return "keyword";
	if (TYPES.has(word)) return "type";
	if (CONST_PATTERN.test(word)) return "const";
	if (call) return "call";
	if (TYPE_PATTERN.test(word)) return "type";

	return null;
};

Highlight.getHtml = function (source) {
	let html = "";
	let lastIndex = 0;

	for (const match of source.matchAll(TOKEN_PATTERN)) {
		const text = match[0];
		const kind = Highlight.getKind(match);
		const before = source.slice(lastIndex, match.index);
		const escapedText = Highlight.escape(text);

		html += Highlight.escape(before);
		html += kind ? `<span class="tok-${kind}">${escapedText}</span>` : escapedText;
		lastIndex = match.index + text.length;
	}

	const rest = source.slice(lastIndex);
	const fullHtml = html + Highlight.escape(rest);

	return fullHtml;
};

Highlight.escape = function (text) {
	const escaped = text
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;");

	return escaped;
};

export default Highlight;
