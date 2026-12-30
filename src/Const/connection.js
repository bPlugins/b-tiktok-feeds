import { useEffect, useState } from '@wordpress/element';

// Whether a TikTok account is connected. The same for every block on the screen, so it is not saved in a block.
const listeners = new Set();
const isConnected = () => !!window.bTikTokFeedData?.tiktokAuthorized;

export const setDisconnected = () => {
	window.bTikTokFeedData.tiktokAuthorized = false;
	listeners.forEach(listener => listener(false));
};

export const useConnected = () => {
	const [connected, setConnected] = useState(isConnected);

	useEffect(() => {
		listeners.add(setConnected);
		setConnected(isConnected());
		return () => listeners.delete(setConnected);
	}, []);

	return connected;
};
