import { __ } from '@wordpress/i18n';
import { gutenbergTabIcon } from './icons';

const slug = 'b-tiktok-feed';

export const dashboardInfo = (info) => {
    const { version, adminUrl } = info;

    return {
        name: 'Feeds for TikTok',
        displayName: 'Feeds for TikTok – Display Video Feeds in Grid Layouts',
        description: 'Feeds for TikTok is a block that shows your TikTok profile and videos on your website, with a lightbox player and a Load More button.',
        slug,
        version,
        displayOurPlugins: false,
        pages: {
            org: `https://wordpress.org/plugins/${slug}/`,
            docs: 'https://wptiktokfeed.com/docs',
            pricing: 'https://bplugins.com/products/tiktok-feed/pricing/'
        },
        adminUrl
    };
};

// Each demo opens on the demo site in a new tab.
export const demoInfo = {
    demos: [
        {
            title: 'Free',
            children: [
                { title: 'Default', url: 'https://wptiktokfeed.com/demo/default/' },
                { title: 'Only Videos', url: 'https://wptiktokfeed.com/demo/only-videos/' },
                { title: 'Load 5 Videos', url: 'https://wptiktokfeed.com/demo/load-5-video/' }
            ]
        },
        {
            title: 'Pro',
            children: [
                { title: 'Card Profile (Pro)', url: 'https://wptiktokfeed.com/demo/card/' },
                { title: 'Compact Profile (Pro)', url: 'https://wptiktokfeed.com/demo/compact/' },
                { title: 'Slider (Pro)', url: 'https://wptiktokfeed.com/demo/default-profile-slider-horizontal/' },
                { title: 'Masonry (Pro)', url: 'https://wptiktokfeed.com/demo/profile-masonry/' }
            ]
        }
    ]
};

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
    keywords: ['TikTok', 'Feed', 'Video'],
    keywordsLabel: 'Block',
    gettingStarted: {
        tabs: [
            {
                key: 'gutenberg',
                label: 'Gutenberg',
                icon: gutenbergTabIcon,
                video: 'https://www.youtube.com/watch?v=8BRnf0wbbdQ',
                isYoutube: true,
                steps: [
                    {
                        num: 1,
                        title: 'Add the block',
                        body: 'Open the block editor on any post or page. Click the <strong>+</strong> icon and search for <strong>B TikTok Feed</strong>.',
                        link: { url: `${adminUrl}post-new.php`, label: 'Open Editor' }
                    },
                    {
                        num: 2,
                        title: 'Connect your TikTok account',
                        body: 'In the block settings, click <strong>Add TikTok Account</strong>, log in to TikTok and allow access. You come back to the editor when it is done.'
                    },
                    {
                        num: 3,
                        title: 'Publish',
                        body: 'Choose what to show, the columns and the colors, then click Publish.'
                    }
                ]
            }
        ]
    },

    changelogsLimit: 6,
    changelogsReadMoreLabel: 'View More Changelogs',
    changelogs: [
        {
            version: '1.1.2 – 29 December, 2026',
            type: 'fix',
            list: [
                'If TikTok does not answer, the plugin waits ten minutes before asking again.',
                'Load More pages are kept for 15 minutes.',
                'Saved colors are checked before the block settings show them.',
                'The block\'s class names have a prefix, so they no longer clash with a theme.'
            ]
        },
        {
            version: '1.1.1 – 29 December, 2026',
            type: 'fix',
            list: [
                'The profile, video and account data received from TikTok is sanitized before it is stored.',
                'Only the TikTok data that the block shows is requested.',
                'The block settings no longer close the panels of other blocks and plugins.'
            ]
        },
        {
            version: '1.1.0 – 13 December, 2026',
            type: 'update',
            list: [
                'Removed the usage-data opt-in and the options that only Pro offers.',
                'TikTok is contacted only for a feed on the page, never just because the plugin is active.',
                'Security and code-quality improvements.'
            ]
        },
        {
            version: '1.0.25 – 18 January, 2026',
            type: 'fix',
            list: ['The broken access control vulnerability has been fixed.']
        },
        {
            version: '1.0.24 – 20 December, 2025',
            type: 'fix',
            list: ['Nonce check on admin_init.']
        },
        {
            version: '1.0.23 – 18 November, 2025',
            type: 'fix',
            list: ['Solved Patchstack vulnerability issues.']
        },
        {
            version: '1.0.22 – 11 August, 2025',
            type: 'fix',
            list: ['The broken access control vulnerability has been resolved.']
        },
        {
            version: '1.0.21 – 18 April, 2025',
            type: 'update',
            list: ['Compatible with WordPress 6.8.']
        }
    ]
});
