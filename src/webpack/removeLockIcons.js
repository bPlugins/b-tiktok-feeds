// Webpack loader for the icon files of bpl-tools: the padlock and the key, which nothing here shows, are left out of the build.
module.exports = source => ['lockIcon', 'keyIcon'].reduce(
	(code, name) => code.replace(new RegExp(`export const ${name} = <svg[\\s\\S]*?</svg>;?`), `export const ${name} = null;`),
	source
);
