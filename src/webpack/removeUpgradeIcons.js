// Webpack loader for the icon files of bpl-tools: the padlock, key and crown are left out, so the links to Pro are plain text.
module.exports = source => ['crownIcon', 'upgradeProIcon', 'lockIcon', 'keyIcon'].reduce(
	(code, name) => code.replace(new RegExp(`export const ${name} = <svg[\\s\\S]*?</svg>;?`), `export const ${name} = null;`),
	source
);
