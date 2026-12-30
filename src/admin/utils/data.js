import { __ } from '@wordpress/i18n';
import { gutenbergTabIcon } from './icons';

const slug = 'b-tiktok-feed';

// The Welcome page (bpl-tools) prints these texts as HTML. A translation may only bring <strong>; everything else is shown as text.
export const onlyStrong = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/&lt;(\/?)strong&gt;/g, '<$1strong>');

export const dashboardInfo = (info) => {
    const { version, adminUrl } = info;

    return {
        name: 'Feeds for TikTok',
        displayName: 'Feeds for TikTok – Display Video Feeds in Grid Layouts',
        description: __('Feeds for TikTok is a block that shows your TikTok profile and videos on your website, with a lightbox player and a Load More button.', 'b-tiktok-feed'),
        slug,
        version,
        displayOurPlugins: false,
        pages: {
            org: `https://wordpress.org/plugins/${slug}/`,
            docs: 'https://wptiktokfeed.com/docs',
            pricing: 'https://bplugins.com/products/my-social-feeds/pricing/'
        },
        adminUrl
    };
};

// Each demo opens on the demo site in a new tab.
export const demoInfo = () => ({
    demos: [
        {
            title: __('Free', 'b-tiktok-feed'),
            children: [
                { title: __('Default', 'b-tiktok-feed'), url: 'https://wptiktokfeed.com/demo/default/' },
                { title: __('Only Videos', 'b-tiktok-feed'), url: 'https://wptiktokfeed.com/demo/only-videos/' },
                { title: __('Load 5 Videos', 'b-tiktok-feed'), url: 'https://wptiktokfeed.com/demo/load-5-video/' }
            ]
        },
        {
            title: __('Pro', 'b-tiktok-feed'),
            children: [
                { title: __('Card Profile (Pro)', 'b-tiktok-feed'), url: 'https://wptiktokfeed.com/demo/card/' },
                { title: __('Compact Profile (Pro)', 'b-tiktok-feed'), url: 'https://wptiktokfeed.com/demo/compact/' },
                { title: __('Slider (Pro)', 'b-tiktok-feed'), url: 'https://wptiktokfeed.com/demo/default-profile-slider-horizontal/' },
                { title: __('Masonry (Pro)', 'b-tiktok-feed'), url: 'https://wptiktokfeed.com/demo/profile-masonry/' }
            ]
        }
    ]
});

export const proFeatures = () => [
    __('Slider and Masonry layouts', 'b-tiktok-feed'),
    __('Card and Compact profile layouts', 'b-tiktok-feed'),
    __('Ready-made patterns', 'b-tiktok-feed'),
    __('Shortcode, to show a feed outside the block editor', 'b-tiktok-feed'),
    __('Video image ratio, overlay colors and hide the like, comment and view counts', 'b-tiktok-feed'),
    __('Video details next to the video in the lightbox', 'b-tiktok-feed'),
    __('View on TikTok button, and hide the Load More button or change its text', 'b-tiktok-feed'),
    __('Typography for the name, share button, counts, biography and buttons', 'b-tiktok-feed'),
    __('Your own cache time for the profile and the videos', 'b-tiktok-feed')
];

export const welcomeInfo = (adminUrl) => ({
    keywords: [__('TikTok', 'b-tiktok-feed'), __('Feed', 'b-tiktok-feed'), __('Video', 'b-tiktok-feed')],
    keywordsLabel: __('Block', 'b-tiktok-feed'),
    gettingStarted: {
        tabs: [
            {
                key: 'gutenberg',
                label: __('Gutenberg', 'b-tiktok-feed'),
                icon: gutenbergTabIcon,
                video: 'https://www.youtube.com/watch?v=8BRnf0wbbdQ',
                isYoutube: true,
                steps: [
                    {
                        num: 1,
                        title: __('Add the block', 'b-tiktok-feed'),
                        body: onlyStrong(__('Open the block editor on any post or page. Click the <strong>+</strong> icon and search for <strong>B TikTok Feed</strong>.', 'b-tiktok-feed')),
                        link: { url: `${adminUrl}post-new.php`, label: __('Open Editor', 'b-tiktok-feed') }
                    },
                    {
                        num: 2,
                        title: __('Connect your TikTok account', 'b-tiktok-feed'),
                        body: onlyStrong(__('In the block settings, click <strong>Add TikTok Account</strong>, log in to TikTok and allow access. You come back to the editor when it is done.', 'b-tiktok-feed'))
                    },
                    {
                        num: 3,
                        title: __('Publish', 'b-tiktok-feed'),
                        body: onlyStrong(__('Choose what to show, the columns and the colors, then click Publish.', 'b-tiktok-feed'))
                    }
                ]
            }
        ]
    },

    changelogsLimit: 6,
    changelogsReadMoreLabel: __('View More Changelogs', 'b-tiktok-feed'),
    changelogs: [
        {
            version: '1.2.0 – 30 December, 2026',
            type: 'fix',
            list: [
                onlyStrong(__('Requests that carry the TikTok tokens no longer follow a redirect to another address.', 'b-tiktok-feed')),
                onlyStrong(__('No more videos are stored than the feed asked for.', 'b-tiktok-feed')),
                onlyStrong(__('A feed with broken settings no longer stops the other feeds on the page.', 'b-tiktok-feed')),
                onlyStrong(__('The feed shows when an optimization plugin delays the scripts.', 'b-tiktok-feed')),
                onlyStrong(__('The TikTok connection stays when an object cache is cleared.', 'b-tiktok-feed')),
                onlyStrong(__('Add TikTok Account asks before it publishes or loses unsaved changes.', 'b-tiktok-feed')),
                onlyStrong(__('The profile fits on phones, and the counts show on touch screens.', 'b-tiktok-feed'))
            ]
        },
        {
            version: '1.1.3 – 30 December, 2026',
            type: 'fix',
            list: [
                onlyStrong(__('If TikTok does not answer, the feed keeps showing the last videos and the last profile.', 'b-tiktok-feed')),
                onlyStrong(__('Theme colors and the color of the gallery work.', 'b-tiktok-feed')),
                onlyStrong(__('Load More shows a message when the videos could not be loaded.', 'b-tiktok-feed')),
                onlyStrong(__('A feed on a page kept by a page cache for a long time still loads.', 'b-tiktok-feed')),
                onlyStrong(__('The block settings no longer change the look of other blocks\' settings.', 'b-tiktok-feed'))
            ]
        },
        {
            version: '1.1.2 – 29 December, 2026',
            type: 'fix',
            list: [
                onlyStrong(__('If TikTok does not answer, the plugin waits ten minutes before asking again.', 'b-tiktok-feed')),
                onlyStrong(__('Load More pages are kept for 15 minutes.', 'b-tiktok-feed')),
                onlyStrong(__('Saved colors are checked before the block settings show them.', 'b-tiktok-feed')),
                onlyStrong(__('The block\'s class names have a prefix, so they no longer clash with a theme.', 'b-tiktok-feed'))
            ]
        },
        {
            version: '1.1.1 – 29 December, 2026',
            type: 'fix',
            list: [
                onlyStrong(__('The profile, video and account data received from TikTok is sanitized before it is stored.', 'b-tiktok-feed')),
                onlyStrong(__('Only the TikTok data that the block shows is requested.', 'b-tiktok-feed')),
                onlyStrong(__('The block settings no longer close the panels of other blocks and plugins.', 'b-tiktok-feed'))
            ]
        },
        {
            version: '1.1.0 – 13 December, 2026',
            type: 'update',
            list: [
                onlyStrong(__('Removed the usage-data opt-in and the options that only Pro offers.', 'b-tiktok-feed')),
                onlyStrong(__('TikTok is contacted only for a feed on the page, never just because the plugin is active.', 'b-tiktok-feed')),
                onlyStrong(__('Security and code-quality improvements.', 'b-tiktok-feed'))
            ]
        },
        {
            version: '1.0.25 – 18 January, 2026',
            type: 'fix',
            list: [__('The broken access control vulnerability has been fixed.', 'b-tiktok-feed')]
        },
        {
            version: '1.0.24 – 20 December, 2025',
            type: 'fix',
            list: [__('Nonce check on admin_init.', 'b-tiktok-feed')]
        },
        {
            version: '1.0.23 – 18 November, 2025',
            type: 'fix',
            list: [__('Solved Patchstack vulnerability issues.', 'b-tiktok-feed')]
        },
        {
            version: '1.0.22 – 11 August, 2025',
            type: 'fix',
            list: [__('The broken access control vulnerability has been resolved.', 'b-tiktok-feed')]
        },
        {
            version: '1.0.21 – 18 April, 2025',
            type: 'update',
            list: [__('Compatible with WordPress 6.8.', 'b-tiktok-feed')]
        }
    ]
});
