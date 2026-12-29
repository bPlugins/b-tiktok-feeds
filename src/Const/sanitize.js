// The same checks as includes/attributes.php: values that go into the <style> element must match their type.
const isColor = value => 'string' === typeof value && ('' === value.trim() || /^#[0-9a-f]{3,8}$/i.test(value.trim()) || /^(rgb|hsl)a?\(\s*[0-9.%\s,/]+\)$/i.test(value.trim()) || /^[a-z]{3,20}$/i.test(value.trim()));
// A CSS gradient made only of colours, angles and stops: no url(), quotes, semicolons or braces.
const isGradient = value => 'string' === typeof value && value.length <= 500 && /^(repeating-)?(linear|radial|conic)-gradient\([a-z0-9#%.,()\s-]+\)$/i.test(value.trim()) && !/url|expression|image|attr/i.test(value);
const isLength = value => /^-?\d*\.?\d+(px|%|em|rem|vw|vh)?$/.test(String(value ?? '').trim());

export const color = (value, fallback = '') => (isColor(value) ? value.trim() : fallback);
export const length = (value, fallback = '0') => (isLength(value) ? String(value).trim() : fallback);
export const box = (value, fallback = '0') => ['top', 'right', 'bottom', 'left'].map(side => length(value?.[side], fallback)).join(' ');
// A gradient is kept only if it passes isGradient; with none set, getColorsCSS uses its default, as the control shows.
export const colors = (value) => {
	const clean = { color: color(value?.color), bg: color(value?.bg) };
	const gradient = value?.gradient;
	if ('gradient' === value?.bgType && (undefined === gradient || '' === gradient || isGradient(gradient))) {
		clean.bgType = 'gradient';
		if (gradient) {
			clean.gradient = gradient.trim();
		}
	}
	return clean;
};
// The CSS of a colour set, checked by colors().
export const colorsCSS = (value) => {
	const { color: text, bg, bgType, gradient = 'linear-gradient(135deg, #0040E3, #18D4FD)' } = colors(value);
	const background = 'gradient' === bgType ? gradient : bg;
	return `${text ? `color: ${text};` : ''}${background ? `background: ${background};` : ''}`;
};
// A saved colour set for the colour controls, whose swatches print the value as CSS: a value that fails the checks is left out.
export const pickerColors = (value) => {
	const { gradient, ...rest } = value || {};
	return { ...rest, color: color(rest.color), bg: color(rest.bg), ...(isGradient(gradient) ? { gradient } : {}) };
};
export const alignment = value => (['flex-start', 'center', 'flex-end'].includes(value) ? value : 'center');
export const cssId = value => String(value ?? '').replace(/[^A-Za-z0-9-]/g, '');

// A link from the TikTok API is used only if it is an https address.
export const safeUrl = value => ('string' === typeof value && /^https:\/\//i.test(value) ? value : undefined);
