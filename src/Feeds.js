import { __ } from '@wordpress/i18n';

import Profile from './components/Profile';
import { contentPreloader } from './Const/icons';
import Default from './components/layout/Default';
import Lightbox from './components/child/Lightbox';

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
	const { attributes, isBackend = false, refreshKey = 0, react: { useEffect, useRef, useState } } = props;
	const { isProfile, videosLists, columns, isProfileImg, isDisplayName, isShareBtn, isFollowing, isFollowers, isTotalLike, isBio, authorized } = attributes;

	const [videos, setVideos] = useState([]);
	const [userInfo, setUserInfo] = useState({});
	const [info, setInfo] = useState({});
	const [loading, setLoading] = useState(false);
	const [failed, setFailed] = useState(false);
	const [lightbox, setLightbox] = useState(null);
	const lastRequest = useRef(0);

	const screenSize = window?.innerWidth;
	const device = screenSize <= 576 ? 'mobile' : (screenSize <= 768 ? 'tablet' : 'desktop');
	const count = videosLists?.[device] || 9;

	const isAuthorized = isBackend ? authorized : !!pageData().tiktokAuthorized;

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

			// A failed Load More leaves the feed and the button as they are, to try again.
			const isFailed = !reset && !list.length && undefined === page.has_more;
			setFailed(isFailed);
			if (isFailed) {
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
			setFailed(!reset);
		});
	};

	useEffect(() => {
		if (isAuthorized) {
			fetchData(false, true);
		}
	}, [refreshKey, videosLists, isAuthorized]);

	if (!isAuthorized) {
		if (isBackend) {
			return <div className='ttpUnAuthor'><h2>{__('Authorization Required', 'b-tiktok-feed')}</h2></div>;
		}
		return null;
	}

	return <div className='ttptiktok'>
		{isProfile && <Profile isProfileImg={isProfileImg} userInfo={userInfo} isDisplayName={isDisplayName} isShareBtn={isShareBtn} isFollowing={isFollowing} isFollowers={isFollowers} isTotalLike={isTotalLike} isBio={isBio} />}

		{!videos?.length && !loading && <div className='ttpEmptyVideo'>
			<h3>{__('Videos Not Found', 'b-tiktok-feed')}</h3>
		</div>}

		<div className={`ttpfeedItemArea btiktokGrid btiktokColumns-${columns.desktop} btiktokColumns-tablet-${columns.tablet} btiktokColumns-mobile-${columns.mobile}`}>
			<Default attributes={attributes} videos={videos} onOpen={(index, doc) => setLightbox({ index, doc })} />
		</div>

		{loading ?
			<div className='btiktokPreloader'>{contentPreloader}</div>
			: info?.hasMore && <div className='ttpHasMore'>
				<button type='button' onClick={() => fetchData(info.cursor)}>{__('Load More', 'b-tiktok-feed')}</button>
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
