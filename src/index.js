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
		const message = __('The TikTok account could not be connected. Please click Add TikTok Account again.', 'b-tiktok-feed');
		wp.data.dispatch('core/notices')?.createErrorNotice(message, { id: 'b-tiktok-feed-connect' });
		// The Customizer does not show the notices of the editor. It prints this message as HTML, so the text is escaped for it.
		if (wp.customize?.notifications && wp.customize.Notification) {
			wp.customize.notifications.add(new wp.customize.Notification('b-tiktok-feed-connect', { type: 'error', dismissible: true, message: message.replace(/&/g, '&amp;').replace(/</g, '&lt;') }));
		}
	}
});
