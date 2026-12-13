// bpl-tools strings get this plugin's text domain (see ../bpl-tools/i18n/readme.md).
module.exports = {
	presets: ['@wordpress/babel-preset-default'],
	plugins: [
		['../bpl-tools/i18n/babel-plugin-text-domain', { domain: 'b-tiktok-feed' }]
	]
};
