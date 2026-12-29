import { __ } from '@wordpress/i18n';

import Profile from './components/Profile';
import { contentPreloader } from './Const/icons';
import Default from './components/layout/Default';
import Lightbox from './components/child/Lightbox';

const Feeds = (props) => {
	const { attributes, isBackend = false, refreshKey = 0, react: { useEffect, useState } } = props;
	const { isProfile, videosLists, columns, isProfileImg, isDisplayName, isShareBtn, isFollowing, isFollowers, isTotalLike, isBio, authorized } = attributes;

	const [videos, setVideos] = useState([]);
	const [userInfo, setUserInfo] = useState({});
	const [info, setInfo] = useState({});
	const [loading, setLoading] = useState(false);
	const [lightbox, setLightbox] = useState(null);

	const screenSize = window?.innerWidth;
	const device = screenSize <= 576 ? 'mobile' : (screenSize <= 768 ? 'tablet' : 'desktop');
	const count = videosLists?.[device] || 9;

	const isAuthorized = isBackend ? authorized : !!bTikTokFeedData?.tiktokAuthorized;

	const fetchData = (cursor, reset = false) => {
		setLoading(true);
		const params = { action: 'b_tiktok_feed_videos', nonce: bTikTokFeedData?.nonce, max_count: count };
		if (cursor) {
			params.cursor = cursor;
			params.cursor_key = info.cursorKey;
		}

		fetch(`${bTikTokFeedData?.ajaxUrl}?${new URLSearchParams(params)}`).then(res => res.json()).then(res => {
			setLoading(false);
			const list = res?.videos?.videos || [];

			// A failed Load More leaves the feed and the button as they are, to try again.
			if (!reset && !list.length) {
				return;
			}
			setInfo({ cursor: res?.videos?.cursor || '', cursorKey: res?.videos?.cursor_key || '', hasMore: !!res?.videos?.has_more });
			setVideos(prev => (reset ? list : [...prev, ...list]));
			setUserInfo(prev => res?.user_info?.user || (reset ? {} : prev));
		}).catch(() => setLoading(false));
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

		<div className={`ttpfeedItemArea ttpGrid ttpColumns-${columns.desktop} ttpColumns-tablet-${columns.tablet} ttpColumns-mobile-${columns.mobile}`}>
			<Default attributes={attributes} videos={videos} onOpen={(index, doc) => setLightbox({ index, doc })} />
		</div>

		{loading ?
			<div className='ttpPreloader'>{contentPreloader}</div>
			: info?.hasMore && <div className='ttpHasMore'>
				<button type='button' onClick={() => fetchData(info.cursor)}>{__('Load More', 'b-tiktok-feed')}</button>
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
