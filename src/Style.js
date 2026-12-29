import { alignment, box, color, colorsCSS, cssId, length } from './Const/sanitize';

const Style = ({ attributes, id }) => {
	const { profilebgColor, profileAlignment, profilePadding, columnGap, rowGap, displayNameColor, btnPadding, layoutColors, sharebtnColors, sharebtnHoverColors, countNumColor, TextColor, bioColor, loadMoreBtnColors, viewLoadBtnPadding, loadMoreBtnHoverColors } = attributes;

	const mainEl = `#${cssId(id)}`;
	const profile = `${mainEl} .ttptiktok .ttpProfile .ttpUserProfileInfo`;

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

		${profile} .ttpDisplayNameShare a:nth-child(1) {
			color: ${color(displayNameColor, '#fff') || '#fff'};
		}

		${profile} .ttpProfileInfo .ttpDisplayNameShare .ttpShareBtn {
			${colorsCSS(sharebtnColors)}
			padding: ${box(btnPadding)};
		}

		${profile} .ttpProfileInfo .ttpDisplayNameShare .ttpShareBtn:hover {
			${colorsCSS(sharebtnHoverColors)}
		}

		${profile} .ttpSocialCount ul li span {
			color: ${color(countNumColor, '#fff')};
		}

		${profile} .ttpSocialCount ul li {
			color: ${color(TextColor, '#ffffffbf')};
		}

		${profile} .ttpUserBio p {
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
