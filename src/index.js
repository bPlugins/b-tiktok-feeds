import { registerBlockType } from '@wordpress/blocks';
import domReady from '@wordpress/dom-ready';
import { __ } from '@wordpress/i18n';

import metadata from './block.json';
import Edit from './Edit';
import './editor.scss';
import { playCount } from './Const/icons';

registerBlockType(metadata, {
	icon: playCount('currentColor', 24),

	// Build in Functions
	edit: Edit,

	save: () => null
});

domReady(() => {
	if (window.bTikTokFeedData?.connectFailed) {
		wp.data.dispatch('core/notices')?.createErrorNotice(__('The TikTok account could not be connected. Please click Add TikTok Account again.', 'b-tiktok-feed'), { id: 'b-tiktok-feed-connect' });
	}
});
