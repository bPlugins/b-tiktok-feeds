import { createRoot } from 'react-dom';
import { useEffect, useState } from 'react';

import './style.scss';
import Style from './Style';
import Feeds from './Feeds';

document.addEventListener('DOMContentLoaded', () => {
	document.querySelectorAll('.wp-block-ttp-tiktok-player').forEach(feedsEl => {
		if (!feedsEl.dataset.attributes) {
			return;
		}
		const attributes = JSON.parse(feedsEl.dataset.attributes);
		const id = feedsEl?.id;

		createRoot(feedsEl).render(<>
			<Style attributes={attributes} id={id} />
			<Feeds attributes={attributes} isBackend={false} react={{ useEffect, useState }} />
		</>);

		feedsEl?.removeAttribute('data-attributes');
	});
});
