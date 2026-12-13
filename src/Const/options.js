import { __ } from '@wordpress/i18n';

const options = {
	alignSelect: [
		{ label: __('Left', 'b-tiktok-feed'), value: 'flex-start' },
		{ label: __('Center', 'b-tiktok-feed'), value: 'center' },
		{ label: __('Right', 'b-tiktok-feed'), value: 'flex-end' },
	],

	generalStyleTabs: [
		{ name: 'general', title: __('General', 'b-tiktok-feed') },
		{ name: 'style', title: __('Style', 'b-tiktok-feed') },
	],

	pxUnit: (def = 0) => ({ value: 'px', label: 'px', default: def }),
	perUnit: (def = 0) => ({ value: '%', label: '%', default: def }),
	emUnit: (def = 0) => ({ value: 'em', label: 'em', default: def }),
};
export default options;
