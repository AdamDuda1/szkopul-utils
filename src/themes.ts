type rgb = number[];

type theme = {
	background: string,
	text: string,
	accent: string,
};

export type themeName = '' | 'dracula' | 'nord' | 'gruvbox' | 'everforest' | 'monokai';

const THEMES: Record<string, theme | undefined> = {
	dracula: {background: '#282a36', text: '#f8f8f2', accent: '#bd93f9'},
	nord: {background: '#2e3440', text: '#eceff4', accent: '#88c0d0'},
	gruvbox: {background: '#282828', text: '#ebdbb2', accent: '#fe8019'},
	everforest: {background: '#2d353b', text: '#d3c6aa', accent: '#a7c080'},
	monokai: {background: '#272822', text: '#f8f8f2', accent: '#ff6188'},
};

const KEY_THEME = 'szkopul-utils-theme';
const DARK_READER_VARIABLE = /^--darkreader-(background|text|border)-[0-9a-f]+$/;
const DARK_READER_BACKGROUND = 26;
const DARK_READER_TEXT = 230;

function parseColor(color: string): rgb {
	if (color.startsWith('#')) return [ 1, 3, 5 ].map((i) => parseInt(color.slice(i, i + 2), 16));
	return (color.match(/[\d.]+/g) ?? []).map(Number);
}

function mix(from: rgb, to: rgb, amount: number) {
	return from.map((value, i) => Math.round(value + (to[i] - value) * amount));
}

function recolor(variable: string, color: string, theme: theme) {
	if (variable === '--darkreader-text-ffffff') return null; // text on buttons and badges

	const [ r, g, b, alpha = 1 ] = parseColor(color);
	const background = parseColor(theme.background);
	const isGray = Math.max(r, g, b) - Math.min(r, g, b) < 28;
	const isSiteBlue = b - r > 100 && b - g > 50;

	let result: rgb;
	if (isGray) {
		const lightness = ((r + g + b) / 3 - DARK_READER_BACKGROUND) / (DARK_READER_TEXT - DARK_READER_BACKGROUND);
		result = lightness < 0 ? mix(background, [ 0, 0, 0 ], -lightness * 4) : mix(background, parseColor(theme.text), lightness);
	} else if (isSiteBlue) {
		result = mix(background, parseColor(theme.accent), variable.includes('text') ? 1 : b / 255 / 2);
	} else return null;

	return `rgba(${ result.join(', ') }, ${ alpha })`;
}

function attachThemeCSS(colors: Record<string, string>) {
	let style = document.getElementById(KEY_THEME);
	if (!style) {
		style = document.createElement('style');
		style.id = KEY_THEME;
		style.className = 'stylus'; // Dark Reader skips stylesheets with this class
		document.documentElement.appendChild(style);
	}

	const lines = Object.entries(colors).map(([ variable, color ]) => `${ variable }: ${ color } !important;`);
	style.textContent = `html[data-darkreader-mode] { ${ lines.join('\n') } }`;
}

function readSavedTheme(): { name: string, colors: Record<string, string> } {
	return JSON.parse(localStorage.getItem(KEY_THEME) ?? '{"name": "", "colors": {}}');
}

export function applySavedTheme() {
	attachThemeCSS(readSavedTheme().colors);
}

// formulas in older statements are black images
function recolorFormulas(theme: theme) {
	const [ r, g, b ] = parseColor(theme.text).map((value) => value / 255);
	const host = document.createElement('div');
	host.innerHTML = `
		<svg width="0" height="0" style="position: absolute;">
			<filter id="szkopul-utils-formula" color-interpolation-filters="sRGB">
				<feColorMatrix values="0 0 0 0 ${ r }  0 0 0 0 ${ g }  0 0 0 0 ${ b }  -0.33 -0.33 -0.33 1 0"/>
			</filter>
		</svg>
		<style class="stylus">html[data-darkreader-mode] .texmath img { filter: url("#szkopul-utils-formula") !important; }</style>
	`;
	document.documentElement.appendChild(host);
}

export function applyTheme(name: themeName) {
	const theme = THEMES[name];
	if (!theme) {
		localStorage.removeItem(KEY_THEME);
		document.getElementById(KEY_THEME)?.remove();
		return;
	}

	const saved = readSavedTheme();
	const colors = saved.name === name ? saved.colors : {};

	if (saved.name !== name && localStorage.getItem('dark-mode') !== 'enabled') {
		localStorage.setItem(KEY_THEME, JSON.stringify({name, colors}));
		localStorage.setItem('dark-mode', 'enabled');
		window.location.reload();
		return;
	}

	let variablesCount = 0;
	const recolorPage = () => {
		const rule = document.querySelector<HTMLStyleElement>('style.darkreader--variables')?.sheet?.cssRules[0] as CSSStyleRule | undefined;
		if (!rule || rule.style.length === variablesCount) return;
		variablesCount = rule.style.length;

		for (const variable of Array.from(rule.style)) {
			if (!DARK_READER_VARIABLE.test(variable)) continue;
			const color = recolor(variable, rule.style.getPropertyValue(variable).trim(), theme);
			if (color) colors[variable] = color;
			else delete colors[variable];
		}
		attachThemeCSS(colors);
		localStorage.setItem(KEY_THEME, JSON.stringify({name, colors}));
	};

	recolorPage();
	recolorFormulas(theme);
	new MutationObserver(recolorPage).observe(document.documentElement, {childList: true, subtree: true});
}
