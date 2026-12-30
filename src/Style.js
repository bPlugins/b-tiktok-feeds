import { alignment, box, color, colorsCSS, cssId, length } from './Const/sanitize';

const Style = ({ attributes, id }) => {
	const { profilebgColor, profileAlignment, profilePadding, columnGap, rowGap, displayNameColor, btnPadding, layoutColors, sharebtnColors, sharebtnHoverColors, countNumColor, TextColor, bioColor, loadMoreBtnColors, viewLoadBtnPadding, loadMoreBtnHoverColors } = attributes;

	const mainEl = `#${cssId(id)}`;
	const profile = `${mainEl} .ttptiktok .ttpProfile .btiktokUserProfileInfo`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${mainEl} .ttptiktok .ttpfeedItemArea {
			grid-gap: ${length(rowGap, '30px')} ${length(columnGap, '30px')};
			${colorsCSS(layoutColors)}
		}

		${mainEl} .ttptiktok .ttpProfile {
			background-color: ${color(profilebgColor, '#000')};
			padding: ${box(profilePadding)};
		}

		${profile} {
			align-items: ${alignment(profileAlignment)};
		}

		${profile} .btiktokDisplayNameShare a:nth-child(1) {
			color: ${color(displayNameColor, '#fff') || '#fff'};
		}

		${profile} .btiktokProfileInfo .btiktokDisplayNameShare .ttpShareBtn {
			${colorsCSS(sharebtnColors)}
			padding: ${box(btnPadding)};
		}

		${profile} .btiktokProfileInfo .btiktokDisplayNameShare .ttpShareBtn:hover {
			${colorsCSS(sharebtnHoverColors)}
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
			padding: ${box(viewLoadBtnPadding)};
		}

		${mainEl} .ttptiktok .ttpHasMore button:hover {
			${colorsCSS(loadMoreBtnHoverColors)}
		}
		`.replace(/\s+/g, ' ')
	}} />;
};
export default Style;
