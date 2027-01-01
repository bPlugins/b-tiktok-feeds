import { createRoot } from 'react-dom';
import { useEffect, useRef, useState } from 'react';

import './style.scss';
import Style from './Style';
import Feeds from './Feeds';
import metadata from './block.json';

// A page saved by a page cache before 1.1.3 holds the styles of that time: load the ones that fit this script.
const script = document.currentScript?.src;
if (script && !window.bTikTokFeedData?.version) {
	const link = document.createElement('link');
	link.rel = 'stylesheet';
	link.href = new URL(`view.css?ver=${metadata.version}`, script).href;
	document.head.appendChild(link);
}

const start = () => {
	document.querySelectorAll('.wp-block-ttp-tiktok-player').forEach(feedsEl => {
		if (!feedsEl.dataset.attributes) {
			return;
		}
		let attributes;
		try {
			attributes = JSON.parse(feedsEl.dataset.attributes);
		} catch (e) {
			return; // Broken settings of one feed must not stop the others.
		}
		if (!attributes || 'object' !== typeof attributes) {
			return;
		}
		const id = feedsEl?.id;
		// Its own new class, as typed HTML can carry the id of another feed or of the whole page area. :is() keeps the weight of an id.
		const own = `btiktokFeed-${Math.random().toString(36).slice(2, 10)}`;
		feedsEl.classList.add(own);

		createRoot(feedsEl).render(<>
			<Style attributes={attributes} id={id} scope={`:is(#${own}, .${own})`} />
			<Feeds attributes={attributes} isBackend={false} react={{ useEffect, useRef, useState }} />
		</>);

		feedsEl?.removeAttribute('data-attributes');
	});
};

// An optimization plugin may run this script after the page has loaded.
if ('loading' === document.readyState) {
	document.addEventListener('DOMContentLoaded', start);
} else {
	start();
}
