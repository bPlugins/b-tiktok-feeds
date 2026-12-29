// Webpack loader for the icon files of bpl-tools: the padlock and crown are left out, so the links to Pro are plain text.
module.exports = source => ['crownIcon', 'upgradeProIcon'].reduce(
	(code, name) => code.replace(new RegExp(`export const ${name} = <svg[\\s\\S]*?</svg>;?`), `export const ${name} = null;`),
	source
);
