import { getColorsCSS } from '../../bpl-tools/utils/getCSS';
import { alignment, box, color, colors, cssId, length } from './Const/sanitize';

const Style = ({ attributes, id }) => {
	const { profilebgColor, profileAlignment, profilePadding, columnGap, rowGap, displayNameColor, btnPadding, layoutColors, sharebtnColors, sharebtnHoverColors, countNumColor, TextColor, bioColor, loadMoreBtnColors, viewLoadBtnPadding, loadMoreBtnHoverColors } = attributes;

	const mainEl = `#${cssId(id)}`;
	const profile = `${mainEl} .ttptiktok .ttpProfile .userProfileInfo`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${mainEl} .ttptiktok .ttpfeedItemArea {
			grid-gap: ${length(rowGap, '30px')} ${length(columnGap, '30px')};
			${getColorsCSS(colors(layoutColors))};
		}

		${mainEl} .ttptiktok .ttpProfile {
			background-color: ${color(profilebgColor, '#000')};
			padding: ${box(profilePadding)};
		}

		${profile} {
			align-items: ${alignment(profileAlignment)};
		}

		${profile} .displayNameShare a:nth-child(1) {
			color: ${color(displayNameColor, '#fff') || '#fff'};
		}

		${profile} .profileInfo .displayNameShare .ttpShareBtn {
			${getColorsCSS(colors(sharebtnColors))};
			padding: ${box(btnPadding)};
		}

		${profile} .profileInfo .displayNameShare .ttpShareBtn:hover {
			${getColorsCSS(colors(sharebtnHoverColors))};
		}

		${profile} .social_count ul li span {
			color: ${color(countNumColor, '#fff')};
		}

		${profile} .social_count ul li {
			color: ${color(TextColor, '#ffffffbf')};
		}

		${profile} .user_bio p {
			color: ${color(bioColor, '#fff')};
		}

		${mainEl} .ttptiktok .ttpHasMore button {
			${getColorsCSS(colors(loadMoreBtnColors))};
			padding: ${box(viewLoadBtnPadding)};
		}

		${mainEl} .ttptiktok .ttpHasMore button:hover {
			${getColorsCSS(colors(loadMoreBtnHoverColors))};
		}
		`.replace(/\s+/g, ' ')
	}} />;
};
export default Style;
