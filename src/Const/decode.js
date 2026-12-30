// Turns &lt; and the like back into characters. Its own function, as a page saved by a page cache may not load a new WordPress script.
let field;
export const decodeEntities = (text) => {
	if ('string' !== typeof text || !text.includes('&')) {
		return text;
	}
	// A document of its own: nothing in it can load or run.
	field = field || document.implementation.createHTMLDocument('').createElement('textarea');
	field.innerHTML = text;
	return field.value;
};
