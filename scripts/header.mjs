// Builds the animated banner at the top of the profile README:
// assets/header-light.svg and assets/header-dark.svg, in the sky colors of https://stillgrow.ing.
// Edit the text below, then run: node scripts/header.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const NAME = "Hi, I'm Sangjin";
const NAME_WIDTH = 433; // NAME in 700 56px Georgia, measured in Chrome. Keeps the wave in place with other fonts.
const TAGLINE = 'A developer who just really enjoys building things.';
// Typed one after another in the terminal, then erased.
const PHRASES = ['I build for the web', 'I build with AI agents', 'I learn in public at stillgrow.ing'];

const THEMES = {
	light: {
		bg1: '#e4f5fe', bg2: '#c3eafd', text: '#1f2329', muted: '#3f4752', accent: '#1a6189',
		blob1: '#ffffff', blob1Op: 0.75, blob2: '#8fd3f7', blob2Op: 0.55,
		term: '#1f2329', termBorder: '#1f2329', termText: '#e4f5fe', prompt: '#7cc8f0', ring: '#ffffff',
	},
	dark: {
		bg1: '#151518', bg2: '#1f3a4b', text: '#e7e7ea', muted: '#b4b8c0', accent: '#a3dcfa',
		blob1: '#a3dcfa', blob1Op: 0.14, blob2: '#2f6a8a', blob2Op: 0.5,
		term: '#0d0d10', termBorder: '#2a2a31', termText: '#e4f5fe', prompt: '#a3dcfa', ring: '#2c353c',
	},
};

// Terminal layout and typing speed.
const TERM = { x: 64, y: 192, w: 560, h: 88 };
const TEXT_X = 116; // first character, after the "$" prompt
const TEXT_Y = 258;
const CHAR_W = 12; // 20px monospace; textLength makes every font match
const SLOT = 4; // seconds per phrase
const CYCLE = SLOT * PHRASES.length;
const TYPE = 0.06; // seconds per character
const HOLD_END = 3.2; // erase starts here, inside a slot
const ERASE_END = 3.6;

const AVATAR = { cx: 836, cy: 160, r: 100 };
const avatar = readFileSync(new URL('../assets/avatar.jpg', import.meta.url)).toString('base64');

const pct = (t) => `${+((t / CYCLE) * 100).toFixed(3)}%`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function phraseCss(i, n) {
	const start = i * SLOT;
	const w = n * CHAR_W;
	const first = i === 0 ? '0%' : `0%, ${pct(start)}`;
	const show = [`0% { opacity: ${i === 0 ? 1 : 0}; }`];
	if (i > 0) show.push(`${pct(start)} { opacity: 1; }`);
	if (start + SLOT < CYCLE) show.push(`${pct(start + SLOT)}, 100% { opacity: 0; }`);
	return `
		@keyframes type${i} {
			${first} { transform: translateX(0); animation-timing-function: steps(${n}, end); }
			${pct(start + n * TYPE)} { transform: translateX(${w}px); animation-timing-function: linear; }
			${pct(start + HOLD_END)} { transform: translateX(${w}px); animation-timing-function: steps(${n}, end); }
			${pct(start + ERASE_END)}, 100% { transform: translateX(0); }
		}
		@keyframes show${i} { ${show.join(' ')} }
		.p${i} { animation: show${i} ${CYCLE}s step-end infinite; }
		.mv${i} { animation: type${i} ${CYCLE}s infinite; }`;
}

function phraseSvg(text, i, c) {
	const w = text.length * CHAR_W;
	return `
		<g class="p p${i}">
			<text class="mono" x="${TEXT_X}" y="${TEXT_Y}" textLength="${w}" lengthAdjust="spacing" fill="${c.termText}">${esc(text)}</text>
			<g class="mv${i}">
				<rect x="${TEXT_X - 1}" y="${TEXT_Y - 22}" width="${w + 24}" height="31" fill="${c.term}"/>
				<rect class="cursor" x="${TEXT_X + 1}" y="${TEXT_Y - 17}" width="10" height="21" rx="1.5" fill="${c.prompt}"/>
			</g>
		</g>`;
}

const sparkle = 'M0,-9 C1.4,-1.4 1.4,-1.4 9,0 C1.4,1.4 1.4,1.4 0,9 C-1.4,1.4 -1.4,1.4 -9,0 C-1.4,-1.4 -1.4,-1.4 0,-9Z';
const SPARKLES = [
	[600, 62, 0], [680, 292, 1.1], [968, 58, 0.6], [560, 168, 1.8], [972, 270, 2.4], [700, 120, 3.0],
];

function build(c) {
	const first = PHRASES[0].length * CHAR_W;
	return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="320" viewBox="0 0 1000 320" role="img" aria-labelledby="title">
	<title id="title">${esc(NAME)}. ${esc(TAGLINE)} ${PHRASES.map(esc).join('. ')}.</title>
	<defs>
		<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stop-color="${c.bg1}"/>
			<stop offset="1" stop-color="${c.bg2}"/>
		</linearGradient>
		<clipPath id="card"><rect width="1000" height="320" rx="24"/></clipPath>
		<clipPath id="term"><rect x="${TERM.x}" y="${TERM.y}" width="${TERM.w}" height="${TERM.h}" rx="14"/></clipPath>
		<clipPath id="face"><circle cx="${AVATAR.cx}" cy="${AVATAR.cy}" r="${AVATAR.r}"/></clipPath>
		<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="36"/></filter>
	</defs>
	<style>
		.serif { font: 700 56px Georgia, 'Times New Roman', serif; }
		.sans { font: 400 21px -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif; }
		.mono { font: 400 20px ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace; }
		.emoji { font: 46px 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif; }
		.wave { transform-box: fill-box; transform-origin: 70% 80%; animation: wave 2.6s ease-in-out infinite; }
		@keyframes wave {
			0%, 60%, 100% { transform: rotate(0deg); }
			10% { transform: rotate(16deg); } 20% { transform: rotate(-8deg); } 30% { transform: rotate(16deg); }
			40% { transform: rotate(-4deg); } 50% { transform: rotate(10deg); }
		}
		.bob { animation: bob 5s ease-in-out infinite; }
		@keyframes bob { 50% { transform: translateY(-9px); } }
		.orbit { transform-origin: ${AVATAR.cx}px ${AVATAR.cy}px; animation: orbit 12s linear infinite; }
		@keyframes orbit { to { transform: rotate(360deg); } }
		.d1 { animation: d1 18s ease-in-out infinite; }
		.d2 { animation: d2 22s ease-in-out infinite; }
		.d3 { animation: d3 15s ease-in-out infinite; }
		@keyframes d1 { 50% { transform: translate(90px, 40px); } }
		@keyframes d2 { 50% { transform: translate(-110px, -30px); } }
		@keyframes d3 { 50% { transform: translate(-50px, 50px); } }
		.spark { transform-box: fill-box; transform-origin: center; animation: twinkle 3.6s ease-in-out infinite; }
		@keyframes twinkle { 0%, 100% { transform: scale(0.35); opacity: 0.25; } 50% { transform: scale(1); opacity: 0.9; } }
		.cursor { animation: blink 1s step-end infinite; }
		@keyframes blink { 50% { opacity: 0; } }
		${PHRASES.map((p, i) => phraseCss(i, p.length)).join('')}
		@media (prefers-reduced-motion: reduce) {
			* { animation: none !important; }
			.p { opacity: 0; }
			.p0 { opacity: 1; }
			.mv0 { transform: translateX(${first}px); }
		}
	</style>
	<g clip-path="url(#card)">
		<rect width="1000" height="320" fill="url(#bg)"/>
		<g filter="url(#blur)">
			<circle class="d1" cx="160" cy="40" r="120" fill="${c.blob1}" fill-opacity="${c.blob1Op}"/>
			<circle class="d2" cx="720" cy="300" r="150" fill="${c.blob2}" fill-opacity="${c.blob2Op}"/>
			<circle class="d3" cx="960" cy="30" r="95" fill="${c.blob1}" fill-opacity="${c.blob1Op}"/>
		</g>
		${SPARKLES.map(([x, y, d]) => `<g transform="translate(${x} ${y})"><path class="spark" d="${sparkle}" fill="${c.accent}" style="animation-delay: -${d}s"/></g>`).join('\n\t\t')}

		<text class="serif" x="64" y="112" textLength="${NAME_WIDTH}" lengthAdjust="spacing" fill="${c.text}">${esc(NAME)}</text>
		<text class="emoji wave" x="${64 + NAME_WIDTH + 14}" y="110">👋</text>
		<text class="sans" x="66" y="156" fill="${c.muted}">${esc(TAGLINE)}</text>

		<rect x="${TERM.x}" y="${TERM.y}" width="${TERM.w}" height="${TERM.h}" rx="14" fill="${c.term}" stroke="${c.termBorder}"/>
		<g clip-path="url(#term)">
			<circle cx="${TERM.x + 22}" cy="${TERM.y + 20}" r="5.5" fill="#ff5f57"/>
			<circle cx="${TERM.x + 40}" cy="${TERM.y + 20}" r="5.5" fill="#febc2e"/>
			<circle cx="${TERM.x + 58}" cy="${TERM.y + 20}" r="5.5" fill="#28c840"/>
			<text class="mono" x="${TERM.x + 24}" y="${TEXT_Y}" fill="${c.prompt}">$</text>
			${PHRASES.map((p, i) => phraseSvg(p, i, c)).join('')}
		</g>

		<g class="bob">
			<circle cx="${AVATAR.cx}" cy="${AVATAR.cy}" r="${AVATAR.r + 8}" fill="${c.ring}"/>
			<image href="data:image/jpeg;base64,${avatar}" x="${AVATAR.cx - AVATAR.r}" y="${AVATAR.cy - AVATAR.r}" width="${AVATAR.r * 2}" height="${AVATAR.r * 2}" clip-path="url(#face)"/>
			<g class="orbit"><circle cx="${AVATAR.cx}" cy="${AVATAR.cy - AVATAR.r - 22}" r="7" fill="${c.accent}"/></g>
		</g>
	</g>
</svg>
`;
}

for (const [name, colors] of Object.entries(THEMES)) {
	const file = new URL(`../assets/header-${name}.svg`, import.meta.url);
	writeFileSync(file, build(colors));
	console.log(`wrote assets/header-${name}.svg`);
}
