import { __ } from '@wordpress/i18n';

import Profile from './components/Profile';
import { contentPreloader } from './Const/icons';
import Default from './components/layout/Default';
import Lightbox from './components/child/Lightbox';
import { deviceNumbers } from './Const/sanitize';
import metadata from './block.json';

const defaults = metadata.attributes;

// Read when it is needed. A page saved by a page cache under 1.0.25 has the data under its old name.
const pageData = () => window.bTikTokFeedData || window.ttpData || {};

// A page cache may keep a page longer than its nonce lasts: then get a new nonce and ask once more.
let freshNonce = '';
const request = async (params, isRetry = false) => {
	const url = query => `${pageData().ajaxUrl}?${new URLSearchParams(query)}`;
	const res = await fetch(url({ ...params, action: 'b_tiktok_feed_videos', nonce: freshNonce || pageData().nonce })).then(r => r.json());

	if ('expired' !== res?.data?.code || isRetry) {
		return res;
	}
	const answer = await fetch(url({ action: 'b_tiktok_feed_nonce' }), { cache: 'no-store' }).then(r => r.json());
	freshNonce = answer?.data || '';
	return request(params, true);
};

const Feeds = (props) => {
	const { attributes, isBackend = false, connected = false, refreshKey = 0, react: { useEffect, useRef, useState } } = props;
	const { isProfile, videosLists, isProfileImg, isDisplayName, isShareBtn, isFollowing, isFollowers, isTotalLike, isBio } = attributes;

	const [videos, setVideos] = useState([]);
	const [userInfo, setUserInfo] = useState({});
	const [info, setInfo] = useState({});
	const [loading, setLoading] = useState(true);
	const [failed, setFailed] = useState(false);
	const [lightbox, setLightbox] = useState(null);
	const lastRequest = useRef(0);
	const isLoaded = useRef(false);
	const gridRef = useRef(null);
	const focusFrom = useRef(null);

	// In the editor the block is in a frame: its width counts, so the Mobile preview shows its own number of videos.
	// null: not read yet, 0: no frame.
	const [frameWidth, setFrameWidth] = useState(isBackend ? null : 0);
	const screenSize = frameWidth || window?.innerWidth;
	const device = screenSize <= 576 ? 'mobile' : (screenSize <= 768 ? 'tablet' : 'desktop');
	const count = deviceNumbers(videosLists, defaults.videosLists.default, 20)[device];
	const columns = deviceNumbers(attributes.columns, defaults.columns.default, 12);

	const isAuthorized = isBackend ? connected : !!pageData().tiktokAuthorized;

	useEffect(() => {
		const view = isBackend && isAuthorized ? gridRef.current?.ownerDocument?.defaultView : null;
		if (!view) {
			return undefined;
		}
		if (view === window) {
			setFrameWidth(0);
			return undefined;
		}
		const read = () => setFrameWidth(view.innerWidth);
		read();
		view.addEventListener('resize', read);
		return () => view.removeEventListener('resize', read);
	}, [isBackend, isAuthorized]);

	const fetchData = (cursor, reset = false) => {
		setLoading(true);
		// Only the answer to the last request counts: an earlier one may come later.
		const id = ++lastRequest.current;
		const params = { max_count: cursor ? info.count : count };
		if (cursor) {
			params.cursor = cursor;
			params.cursor_key = info.cursorKey;
		}

		request(params).then(res => {
			if (id !== lastRequest.current) {
				return;
			}
			setLoading(false);
			const page = res?.videos || {};
			const list = page.videos || [];

			const isFailed = !list.length && undefined === page.has_more;
			setFailed(isFailed);
			// A failed Load More leaves the feed and the button as they are, to try again.
			if (isFailed && !reset) {
				return;
			}
			// The key fits this number of videos only, also when the window gets narrower.
			setInfo({ cursor: page.cursor || '', cursorKey: page.cursor_key || '', hasMore: !!(page.has_more && page.cursor_key), count: params.max_count });
			setVideos(prev => (reset ? list : [...prev, ...list]));
			setUserInfo(prev => res?.user_info?.user || (reset ? {} : prev));
		}).catch(() => {
			if (id !== lastRequest.current) {
				return;
			}
			setLoading(false);
			setFailed(true);
		});
	};

	useEffect(() => {
		// In the editor, wait for the width of the frame: it tells how many videos to ask for.
		if (!isAuthorized || null === frameWidth) {
			return undefined;
		}
		if (!isLoaded.current) {
			isLoaded.current = true;
			fetchData(false, true);
			return undefined;
		}
		// Only in the editor: "Videos Per Page" is a slider, so wait for its last step.
		const timer = setTimeout(() => fetchData(false, true), 500);
		return () => clearTimeout(timer);
	}, [refreshKey, videosLists, isAuthorized, isBackend ? device : '', null === frameWidth]);

	// The keyboard focus moves from Load More to the first new video.
	useEffect(() => {
		if (null !== focusFrom.current) {
			gridRef.current?.querySelectorAll('.btiktokFeedItem')[focusFrom.current]?.focus({ preventScroll: true });
			focusFrom.current = null;
		}
	}, [videos]);

	const loadMore = (e) => {
		if (loading) {
			return;
		}
		const button = e.currentTarget;
		focusFrom.current = button === button.ownerDocument.activeElement ? gridRef.current.querySelectorAll('.btiktokFeedItem').length : null;
		fetchData(info.cursor);
	};

	if (!isAuthorized) {
		if (isBackend) {
			return <div className='ttpUnAuthor'><h2>{__('Authorization Required', 'b-tiktok-feed')}</h2></div>;
		}
		return null;
	}

	return <div className='ttptiktok'>
		{isProfile && Object.keys(userInfo).length > 0 && <Profile isBackend={isBackend} isProfileImg={isProfileImg} userInfo={userInfo} isDisplayName={isDisplayName} isShareBtn={isShareBtn} isFollowing={isFollowing} isFollowers={isFollowers} isTotalLike={isTotalLike} isBio={isBio} />}

		{!videos?.length && !loading && <div className='ttpEmptyVideo'>
			<h3>{failed ? __('The videos could not be loaded. Please try again later.', 'b-tiktok-feed') : __('Videos Not Found', 'b-tiktok-feed')}</h3>
		</div>}

		<div ref={gridRef} className={`ttpfeedItemArea btiktokGrid btiktokColumns-${columns.desktop} btiktokColumns-tablet-${columns.tablet} btiktokColumns-mobile-${columns.mobile}`}>
			<Default attributes={attributes} videos={videos} onOpen={(index, doc) => setLightbox({ index, doc })} />
		</div>

		{loading && <div className='btiktokPreloader'>{contentPreloader}</div>}

		{info?.hasMore && <div className='ttpHasMore'>
			<button type='button' aria-disabled={loading} onClick={loadMore}>{__('Load More', 'b-tiktok-feed')}</button>
			{failed && <p role='status'>{__('The videos could not be loaded. Please try again later.', 'b-tiktok-feed')}</p>}
		</div>}

		{lightbox && <Lightbox
			videos={videos}
			index={lightbox.index}
			doc={lightbox.doc}
			onClose={() => setLightbox(null)}
			onChange={step => setLightbox(box => ({ ...box, index: (box.index + step + videos.length) % videos.length }))}
		/>}
	</div>;
};
export default Feeds;
