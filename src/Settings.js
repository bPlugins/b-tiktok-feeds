import { __ } from '@wordpress/i18n';
import { useState, useEffect } from '@wordpress/element';
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, PanelRow, TabPanel, ToggleControl, SelectControl, RangeControl, Button, __experimentalBoxControl as BoxControl, __experimentalUnitControl as UnitControl, Spinner } from '@wordpress/components';

import { Label, ColorControl, ColorsControl, HelpPanel } from '../../bpl-tools/Components';

import DeviceSwitch from './components/DeviceSwitch';
import { tabController, generateString } from './Const/functions';
import { setDisconnected } from './Const/connection';
import { color, pickerColors } from './Const/sanitize';
import options from './Const/options';
const { generalStyleTabs, pxUnit, perUnit, emUnit } = options;

const Settings = ({ attributes, setAttributes, connected, onRefresh }) => {
	const { isProfile, videosLists, profilebgColor, globalPColor, profileAlignment, profilePadding, btnPadding, sharebtnColors, sharebtnHoverColors, layoutColors, isProfileImg, isDisplayName, isShareBtn, isFollowing, isFollowers, isTotalLike, isBio, overlyIcon, loadMoreBtnColors, loadMoreBtnHoverColors, viewLoadBtnPadding, columns, columnGap, rowGap } = attributes;

	const [device, setDevice] = useState('desktop');
	const [feedDevice, setFeedDevice] = useState('desktop');
	const [loading, setLoading] = useState(false);
	const [postId, setPostId] = useState(null);

	// Asks the server and says so when it did not do it, for example because this screen was open for more than a day.
	const clear = async (actionType, onDone) => {
		setLoading(true);
		try {
			const params = { action: 'b_tiktok_feed_clear', nonce: bTikTokFeedData?.clearNonce, action_type: actionType };
			const res = await fetch(`${bTikTokFeedData?.ajaxUrl}?${new URLSearchParams(params)}`).then(r => r.json());
			if (!res?.success) {
				throw new Error('refused');
			}
			onDone();
		} catch (e) {
			wp.data.dispatch('core/notices')?.createErrorNotice(__('This did not work. Please reload the page and try again.', 'b-tiktok-feed'), { type: 'snackbar' });
		} finally {
			setLoading(false);
		}
	};

	const handleCacheClear = () => clear('clear_cache', onRefresh);
	const handleUnauthorized = () => clear('unauthorized', setDisconnected);

	const handleAuthorize = async () => {
		// Connecting leaves this screen. Say what happens to work that is not saved yet, and let the user stop.
		const editor = wp.data.select('core/editor');
		const hasPost = !!editor?.getCurrentPostId?.();
		// Also when Published or Private was only chosen in the sidebar: saving publishes the post then.
		const isLive = [editor?.getCurrentPostAttribute?.('status'), editor?.getEditedPostAttribute?.('status')].some(status => ['publish', 'private', 'future'].includes(status));
		if (!hasPost && !window.confirm(__('Unsaved changes on this screen will be lost. Save them first. Go to TikTok now?', 'b-tiktok-feed'))) {
			return;
		}
		if (hasPost && isLive && editor?.isEditedPostDirty?.() && !window.confirm(__('Your unsaved changes will be published before TikTok opens. Continue?', 'b-tiktok-feed'))) {
			return;
		}

		// The widgets screen and the site editor have no post to return to: come back to the same address.
		const here = new URL(window.location.href);
		here.hash = '';
		['data', 'nonce', 'state', 'b_tiktok_feed_connect'].forEach(name => here.searchParams.delete(name));
		// In the Customizer, open the same section again.
		const section = window.wp.customize?.state?.('expandedSection')?.get?.()?.id?.replace(/^widgets-inspector-/, '');
		if (section) {
			here.searchParams.set('autofocus[section]', section);
		}
		const pageUrl = /^\d+$/.test(String(postId ?? '')) ? `${bTikTokFeedData?.adminUrl}post.php?post=${postId}&action=edit` : here.href;

		await wp.data.dispatch('core/editor')?.savePost?.();
		if (hasPost && editor?.didPostSaveRequestFail?.()) {
			wp.data.dispatch('core/notices')?.createErrorNotice(__('Your changes could not be saved, so TikTok was not opened. Please save them and try again.', 'b-tiktok-feed'), { type: 'snackbar' });
			return;
		}
		window.location.href = `https://api.bplugins.com/tiktok-landing/?${new URLSearchParams({ state: generateString(15), redirect_url: pageUrl, nonce: bTikTokFeedData?.dataGet })}`;
	};

	useEffect(() => {
		setPostId(wp.data.select('core/editor')?.getCurrentPostId?.());
	}, []);

	return <InspectorControls>
		{!bTikTokFeedData?.canManage ? null : connected ?
			<div className='ttpAuthorization'>
				<Button className='ttpAuthBtn' onClick={handleUnauthorized} disabled={loading}>{__('Remove Authorization', 'b-tiktok-feed')}</Button>
				<Button className='ttpAuthBtn' disabled={loading} onClick={handleCacheClear}>{__('Clear Cache', 'b-tiktok-feed')}</Button>

				{loading && <h3 className='btiktokLoading'><Spinner /></h3>}
			</div>
			: <div className='ttpAuthorization'>
				<Button className='ttpAuthBtn' onClick={handleAuthorize}>{__('Add TikTok Account', 'b-tiktok-feed')}</Button>
			</div>
		}

		{connected && <TabPanel className='bPlTabPanel ttpTabPanel btiktokControls' activeClass='btiktokActiveTab' tabs={generalStyleTabs} onSelect={() => tabController()}>{tab => <>
			{'general' === tab.name && <>
				<HelpPanel slug='b-tiktok-feed' docsLink='https://wptiktokfeed.com/docs' />

				<PanelBody className='bPlPanelBody ttpPanelBody' title={__('Profile', 'b-tiktok-feed')} initialOpen={false}>
					<ToggleControl className='bPlMT20' label={__('Profile', 'b-tiktok-feed')} checked={isProfile} onChange={val => setAttributes({ isProfile: val })} />

					{isProfile && <>
						<ToggleControl label={__('Profile Image', 'b-tiktok-feed')} className='bPlMT20' checked={isProfileImg} onChange={val => setAttributes({ isProfileImg: val })} />

						<ToggleControl label={__('Display Name', 'b-tiktok-feed')} className='bPlMT20' checked={isDisplayName} onChange={val => setAttributes({ isDisplayName: val })} />

						<ToggleControl label={__('Share Button', 'b-tiktok-feed')} className='bPlMT20' checked={isShareBtn} onChange={val => setAttributes({ isShareBtn: val })} />

						<ToggleControl label={__('Following', 'b-tiktok-feed')} className='bPlMT20' checked={isFollowing} onChange={val => setAttributes({ isFollowing: val })} />

						<ToggleControl label={__('Followers', 'b-tiktok-feed')} className='bPlMT20' checked={isFollowers} onChange={val => setAttributes({ isFollowers: val })} />

						<ToggleControl label={__('Total Likes', 'b-tiktok-feed')} className='bPlMT20' checked={isTotalLike} onChange={val => setAttributes({ isTotalLike: val })} />

						<ToggleControl label={__('Biography', 'b-tiktok-feed')} className='bPlMT20' checked={isBio} onChange={val => setAttributes({ isBio: val })} />
					</>}
				</PanelBody>

				<PanelBody className='bPlPanelBody' title={__('Layout', 'b-tiktok-feed')} initialOpen={false}>
					<PanelRow className='bPlMT20'>
						<Label mt='0'>{__('Videos Per Page', 'b-tiktok-feed')}</Label>
						<DeviceSwitch device={feedDevice} onChange={val => setFeedDevice(val)} />
					</PanelRow>
					<RangeControl value={videosLists[feedDevice]} onChange={val => setAttributes({ videosLists: { ...videosLists, [feedDevice]: val } })} min={1} max={20} step={1} />

					<UnitControl className='bPlMT20' label={__('Column Gap:', 'b-tiktok-feed')} labelPosition='left' value={columnGap} onChange={val => setAttributes({ columnGap: val })} units={[pxUnit(30), perUnit(3), emUnit(2)]} isResetValueOnUnitChange={true} />

					<UnitControl className='bPlMT20' label={__('Row Gap:', 'b-tiktok-feed')} labelPosition='left' value={rowGap} onChange={val => setAttributes({ rowGap: val })} units={[pxUnit(40), perUnit(3), emUnit(2.5)]} isResetValueOnUnitChange={true} />

					<PanelRow className='bPlMT20'>
						<Label mt='0'>{__('Columns:', 'b-tiktok-feed')}</Label>
						<DeviceSwitch device={device} onChange={val => setDevice(val)} />
					</PanelRow>
					<RangeControl value={columns[device]} onChange={val => setAttributes({ columns: { ...columns, [device]: val } })} min={1} max={12} step={1} beforeIcon='grid-view' />
				</PanelBody>
			</>}

			{'style' === tab.name && <>
				{isProfile && <PanelBody className='bPlPanelBody' title={__('Profile', 'b-tiktok-feed')} initialOpen={false}>
					<SelectControl className='bPlMT15 bPlMB15' labelPosition='side' label={__('Alignment', 'b-tiktok-feed')} value={profileAlignment} onChange={val => setAttributes({ profileAlignment: val })} options={options.alignSelect} __nextHasNoMarginBottom />

					<ColorControl className='bPlMB10' label={__('Background Color', 'b-tiktok-feed')} value={color(profilebgColor)} onChange={val => setAttributes({ profilebgColor: val })} defaultColor='#000' />

					<ColorControl className='bPlMB10' label={__('Color', 'b-tiktok-feed')} value={color(globalPColor)}
						onChange={val => setAttributes({
							globalPColor: val,
							displayNameColor: val,
							sharebtnColors: { ...pickerColors(sharebtnColors), color: val },
							countNumColor: val,
							TextColor: val,
							bioColor: val
						})}
						defaultColor='#fff' />

					<BoxControl label={__('Padding', 'b-tiktok-feed')} values={profilePadding} onChange={val => setAttributes({ profilePadding: val })} resetValues={{ top: 0, right: 0, bottom: 0, left: 0 }} units={[pxUnit(3), emUnit(2)]} />
				</PanelBody>}

				{isProfile && isShareBtn && <PanelBody className='bPlPanelBody' title={__('Share Button', 'b-tiktok-feed')} initialOpen={false}>
					<BoxControl label={__('Padding', 'b-tiktok-feed')} values={btnPadding} onChange={val => setAttributes({ btnPadding: val })} units={[pxUnit(3), emUnit(2)]} resetValues={{ top: 0, right: 0, bottom: 0, left: 0 }} />

					<ColorsControl label={__('Colors', 'b-tiktok-feed')} value={pickerColors(sharebtnColors)} onChange={val => setAttributes({ sharebtnColors: val })} defaults={{ color: '#fff', bg: '#ff3b5c' }} />

					<ColorsControl label={__('Hover Colors', 'b-tiktok-feed')} value={pickerColors(sharebtnHoverColors)} onChange={val => setAttributes({ sharebtnHoverColors: val })} defaults={{ color: '#fff', bg: '#000' }} />
				</PanelBody>}

				<PanelBody className='bPlPanelBody' title={__('Gallery', 'b-tiktok-feed')} initialOpen={false}>
					<ColorsControl label={__('Colors', 'b-tiktok-feed')} value={pickerColors(layoutColors)} onChange={val => setAttributes({ layoutColors: val })} defaults={{ color: '#fff' }} />

						{(layoutColors?.bg || 'gradient' === layoutColors?.bgType) && <Button variant='secondary' className='bPlMT10' onClick={() => setAttributes({ layoutColors: { color: layoutColors.color, bg: '' } })}>{__('Remove background', 'b-tiktok-feed')}</Button>}
				</PanelBody>

				<PanelBody className='bPlPanelBody' title={__('Overlay', 'b-tiktok-feed')} initialOpen={false}>
					<RangeControl label={__('Icon Size', 'b-tiktok-feed')} value={overlyIcon?.size} onChange={val => setAttributes({ overlyIcon: { ...overlyIcon, size: val } })} min={1} max={100} />
				</PanelBody>

				<PanelBody className='bPlPanelBody' title={__('Load More Button', 'b-tiktok-feed')} initialOpen={false}>
					<ColorsControl label={__('Colors', 'b-tiktok-feed')} value={pickerColors(loadMoreBtnColors)} onChange={val => setAttributes({ loadMoreBtnColors: val })} defaults={{ color: '#fff', bg: '#fe2c55' }} />

					<ColorsControl label={__('Hover Colors', 'b-tiktok-feed')} value={pickerColors(loadMoreBtnHoverColors)} onChange={val => setAttributes({ loadMoreBtnHoverColors: val })} defaults={{ color: '#000', bg: '#fff' }} />

					<BoxControl label={__('Padding', 'b-tiktok-feed')} values={viewLoadBtnPadding} onChange={val => setAttributes({ viewLoadBtnPadding: val })} resetValues={{ top: '6px', right: '12px', bottom: '6px', left: '12px' }} units={[pxUnit(3), emUnit(2)]} />
				</PanelBody>
			</>}
		</>}</TabPanel>}
	</InspectorControls>;
};
export default Settings;
