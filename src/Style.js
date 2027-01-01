import metadata from './block.json';
import { alignment, box, color, colorsCSS, cssId, length } from './Const/sanitize';

const defaults = metadata.attributes;

// scope: a selector for this one feed. Without it, the id counts.
const Style = ({ attributes, id, scope }) => {
	const { profilebgColor, profileAlignment, profilePadding, columnGap, rowGap, displayNameColor, btnPadding, layoutColors, sharebtnColors, sharebtnHoverColors, countNumColor, TextColor, bioColor, loadMoreBtnColors, viewLoadBtnPadding, loadMoreBtnHoverColors } = attributes;

	const mainEl = scope || `#${cssId(id)}`;
	const profile = `${mainEl} .ttptiktok .ttpProfile .btiktokUserProfileInfo`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${mainEl} .ttptiktok .ttpfeedItemArea {
			grid-gap: ${length(rowGap, '30px')} ${length(columnGap, '30px')};
			${colorsCSS(layoutColors)}
		}

		${mainEl} .ttptiktok .ttpProfile {
			background-color: ${color(profilebgColor, '#000')};
			padding: ${box(profilePadding, defaults.profilePadding.default)};
		}

		${profile} {
			align-items: ${alignment(profileAlignment)};
		}

		${profile} .btiktokDisplayNameShare a:not(.ttpShareBtn) {
			color: ${color(displayNameColor, '#fff') || '#fff'};
		}

		${profile} .btiktokProfileInfo .btiktokDisplayNameShare .ttpShareBtn {
			${colorsCSS(sharebtnColors)}
			padding: ${box(btnPadding, defaults.btnPadding.default)};
		}

		${profile} .btiktokProfileInfo .btiktokDisplayNameShare .ttpShareBtn:hover {
			${colorsCSS(sharebtnHoverColors)}
		}

		${profile} .btiktokSocialCount ul {
			justify-content: ${alignment(profileAlignment)};
		}

		${profile} .btiktokSocialCount ul li span {
			color: ${color(countNumColor, '#fff')};
		}

		${profile} .btiktokSocialCount ul li {
			color: ${color(TextColor, '#ffffffbf')};
		}

		${profile} .btiktokUserBio p {
			color: ${color(bioColor, '#fff')};
		}

		${mainEl} .ttptiktok .ttpHasMore button {
			${colorsCSS(loadMoreBtnColors)}
			padding: ${box(viewLoadBtnPadding, defaults.viewLoadBtnPadding.default)};
		}

		${mainEl} .ttptiktok .ttpHasMore button:hover {
			${colorsCSS(loadMoreBtnHoverColors)}
		}
		`.replace(/\s+/g, ' ')
	}} />;
};
export default Style;
