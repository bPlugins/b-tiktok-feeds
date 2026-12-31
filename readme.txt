=== Feeds for TikTok – Display Video Feeds in Grid Layouts ===
Contributors: bplugins, abuhayat, btechnologies
Donate link: https://www.buymeacoffee.com/abuhayat
Tags: block, tiktok, feed, tiktok gallery, tiktok video
Requires at least: 6.5
Tested up to: 7.2
Stable tag: 1.2.0
Requires PHP: 7.4
License: GPLv3 or later
License URI: https://www.gnu.org/licenses/gpl-3.0.html

Show your TikTok profile and videos on your website with a block.

== Description ==

Feeds for TikTok is a block that shows your TikTok profile and your latest videos on your WordPress site. Visitors watch a video in a lightbox without leaving the page.

[Demos](https://wptiktokfeed.com/#demos) | [Documentation](https://wptiktokfeed.com/docs) | [Support](https://wordpress.org/support/plugin/b-tiktok-feed/)

The block reads your videos through TikTok's official API after you connect your TikTok account. See **External Services** below for what is sent to each service, and when.

Feeds for TikTok is made by bPlugins. It is not affiliated with, endorsed by or sponsored by TikTok. TikTok is a trademark of its owner.

= Quick start tutorial =
https://www.youtube.com/watch?v=8BRnf0wbbdQ

= Features =

- **Connect your TikTok account**, remove the connection, and clear the cache from the block settings.
- **Profile**: show or hide the whole profile, the profile picture, the name, the share button, the following, followers and likes counts, and the biography.
- **Profile style**: alignment, background color, text color and padding.
- **Share button**: padding, colors and hover colors.
- **Videos per page**, set for desktop, tablet and mobile.
- **Columns** for desktop, tablet and mobile, with a column gap and a row gap.
- **Like, comment and view counts** on each video.
- **Lightbox**: click a video to play it, with Previous and Next buttons and keyboard support.
- **Load More** button, with colors, hover colors and padding.
- **Gallery colors** and the overlay icon size.

= Feeds for TikTok Pro =

Feeds for TikTok Pro is a separate plugin, part of the [My Social Feeds](https://bplugins.com/products/my-social-feeds/pricing/) bundle. It adds:

- Slider and Masonry layouts.
- Card and Compact profile layouts.
- Ready-made patterns.
- A shortcode, to show a feed outside the block editor.
- Video image ratio, overlay colors, and hiding the like, comment and view counts.
- Video details next to the video in the lightbox.
- A View on TikTok button, and hiding the Load More button or changing its text.
- Typography for the name, share button, counts, biography and buttons.
- Your own cache time for the profile and the videos.

== Installation ==

= From the WordPress dashboard =
1. Go to **Plugins → Add New**.
2. Search for "Feeds for TikTok".
3. Click **Install Now**, then **Activate**.

= Manually =
1. Download the plugin zip file and upload the `b-tiktok-feed` folder to the `/wp-content/plugins/` directory.
2. Activate the plugin through the **Plugins** screen in WordPress.

= Getting started =
1. Open a post or page in the block editor, click **+** and add the **B TikTok Feed** block.
2. In the block settings, click **Add TikTok Account**, log in to TikTok and allow access. You come back to the editor when it is done.
3. Choose what to show, the columns and the colors, then publish.

== Frequently Asked Questions ==

= Is Feeds for TikTok free? =

Yes. Everything this plugin does is free. Feeds for TikTok Pro is a separate plugin with the extra features listed under "Feeds for TikTok Pro".

= How often are the videos updated? =

The videos are kept for an hour and the profile for five hours, then read from TikTok again. If TikTok does not answer, the feed shows the last videos for up to six hours and the last profile for up to a day, and the plugin waits up to ten minutes before asking again. **Clear Cache** in the block settings reads them again right away.

= Does it work with any WordPress theme? =

Yes, it works with any standard WordPress theme.

= Where can I get support? =

Ask on the [support forum](https://wordpress.org/support/plugin/b-tiktok-feed/).

= Where do I report security bugs found in this plugin? =

Please report security bugs found in the source code of the Feeds for TikTok plugin through the [Patchstack Vulnerability Disclosure Program](https://patchstack.com/database/vdp/9e5fbc26-6328-4012-8bcb-4447159584af). The Patchstack team will assist you with verification, CVE assignment, and notify the developers of this plugin.

== Screenshots ==

1. A TikTok feed with the profile and the video grid.
2. The profile header: picture, name, share button, counts and biography.
3. Block settings, General tab: choose which parts of the profile to show.
4. Block settings, General tab: videos per page, columns and gaps.
5. Block settings, Style tab: share button padding and colors.
6. Block settings, Style tab: Load More button colors and padding.

== Changelog ==

= 1.2.0 - 30 December, 2026 =
* Fix: Requests that carry the TikTok tokens no longer follow a redirect to another address.
* Fix: No more videos are stored than the feed asked for, and only the account details the plugin uses.
* Fix: A feed with broken settings no longer stops the other feeds on the page.
* Fix: Tokens stored by an older version are checked before they are used.
* Fix: The feed shows when an optimization plugin delays the scripts.
* Fix: The TikTok connection stays when an object cache is cleared.
* Fix: When the stored videos run out, one view asks TikTok for new ones and the others show the older ones.
* Fix: The lightbox keeps the keyboard focus and gives it back when it closes. Videos without a title have a name for screen readers.
* Fix: Gradients with colors such as rgb(0 0 0 / 50%) show on the page.
* Fix: The editor preview shows the right number of videos after quick changes.
* Fix: Add TikTok Account asks before it publishes or loses unsaved changes, and a failed connection shows a message.
* Fix: A click on the name or the Share button in the editor no longer opens TikTok in place of the editor.
* Fix: The profile picture stays round on phones and next to long names. The Share button keeps its own text size when the name is hidden.
* Fix: Remove Authorization reaches every block on the screen, and opening a post no longer marks it as changed.
* Fix: The profile shows only when there is one, and a feed that could not be loaded says so.
* Fix: The like, comment and view counts show on touch screens and with the keyboard.
* Fix: The gallery background can be removed, and up to 12 columns can be chosen.
* Fix: Data that an older version stored is cleaned once after the update.
* Fix: Deleting a second copy of the plugin no longer ends in an error, and the data stays while another copy of version 1.2.0 or newer is installed. Next to an older copy, the connection stays only where that copy is active.
* Fix: More theme colors and gradients show, such as light-dark(), nested var() and gradient presets. Blocks that already have such a color saved will look different.
* Fix: The Videos Per Page slider asks for the videos once, after the last step.
* Fix: On phones the picture and the name of the profile stay side by side, and the lightbox arrows are right in right-to-left languages.
* Update: The block preview in the inserter is a drawing and asks TikTok for nothing. Pages without the block no longer read the connection.
* Update: The block settings and the dashboard use version 3.2.1 of the shared bPlugins library.

= 1.1.3 - 30 December, 2026 =
* Fix: If TikTok does not answer, the feed keeps showing the last videos for up to six hours and the last profile for up to a day.
* Fix: If TikTok refuses the access token, the plugin gets a new one and asks again at once.
* Fix: Pages that a page cache kept from version 1.0.25 or 1.1.0 show the feed with the new script.
* Fix: A feed on a page that a page cache kept for more than a day still loads.
* Fix: Remove Authorization and Clear Cache say so when they did not work.
* Fix: After all videos of an account are deleted, the feed no longer shows them.
* Fix: The block's settings open on the widgets screen.
* Fix: Load More works after the window is resized, and shows a message when the videos could not be loaded.
* Fix: Load More pages keep the number of videos the list began with, and asking for the last page no longer stops Load More for others.
* Fix: Colors of a theme, such as var() and color-mix(), and the gallery's text color now show on the page. Blocks that already have such a color saved will look different.
* Fix: The styles of the block settings no longer reach the settings of other blocks.
* Update: The texts of the dashboard can be translated.
* Update: Deleting the plugin deletes the TikTok tokens, videos and profile it stored. If My Social Feeds is installed and has not taken over the account yet, the tokens stay for it, and also while a Pro version is active.

= 1.1.2 - 29 December, 2026 =
* Fix: If TikTok does not answer, the plugin waits before asking again, instead of asking on every page view.
* Fix: Load More pages are kept for 15 minutes, and only pages that TikTok's own answers point to can be asked for.
* Fix: The tokens received when an account is connected or refreshed are checked before they are stored.
* Fix: Saved colors are checked before the block settings show them.
* Fix: Two feeds on one page each show their own loading animation.
* Update: The class names in the feed have a prefix, so they no longer clash with a theme. Custom CSS written for the old names needs the new ones.
* Update: Unused styles and code are removed.

= 1.1.1 - 29 December, 2026 =
* Fix: The profile, video and account data received from TikTok is sanitized, field by field, before it is stored.
* Fix: The block settings no longer close the panels of other blocks and plugins.
* Update: Only the TikTok data that the block shows is requested.
* Update: React Router 7.18.8.

= 1.1.0 - 13 December, 2026 =
* Update: Removed the usage-data opt-in. The options and the shortcode that only Pro offers are no longer in this plugin; blocks saved with them show the default design.
* Update: The lightbox is now part of the plugin. The TikTok player loads only when a visitor opens a video.
* Update: TikTok's embed script is no longer loaded on every page.
* Update: The block's scripts load only on pages that show the block. With a block theme, so do its styles. With a classic theme, older WordPress versions load the styles of all blocks on every page.
* Update: The block uses the block API version 3.
* Fix: The video cache works again, and its keys and lifetimes can no longer be chosen by a visitor.
* Fix: Every style setting is checked before it is used on the page.
* Fix: After connecting a TikTok account, the tokens are removed from the address bar.
* Fix: The plugin works on PHP 7.4 and later without notices.

= 1.0.25 - 18 Jan, 2026 =
* The broken access control vulnerability has been fixed.

= 1.0.24 - 20 Dec, 2025 =
* Nonce Verify admin_init;

= 1.0.23 - 18 Nov, 2025 =
* Solved Patchstack vulnerability issues;

= 1.0.22 - 11 Aug, 2025 = 
* The Broken Access Control vulnerability has been resolved;

= 1.0.21 - 18 April, 2025 =
* Compatible with WordPress 6.8.

= 1.0.20 - 11 April, 2025 =
* Some problem fixed;

= 1.0.19 - 19 Feb, 2025 =
* ShortCode problem fixed (Pro)

= 1.0.18 - 17 Dec, 2024 =
* singleton patterns added.

= 1.0.17 - 23 Nov, 2024 =
* _load_textdomain_just_in_time notice solved

= 1.0.16 - 1 Oct, 24 =
* Good news! The pro features are now available on Freemius.

= 1.0.15 - 28 Sept, 24 =
* Several issues resolved.

= 1.0.14- 11 June, 24 =
* Support all domain names before "wp-admin"

= 1.0.13- 25 March, 24 =
* Added option to show/hide video info in Masonry layout videos (Pro)

= 1.0.12- 7 march,24 =
* Tiktok API Problem solved

= 1.0.11- 5 Feb,24 =
* TikTok API version update

= 1.0.10- 9 Nov,23 =
* WordPress version update

= 1.0.9 - 18 sept 2023 = 
* This plugin is in conflict with another plugin; we are currently working on fixing it 

= 1.0.8 =
* Some issues have been resolved

= 1.0.7 =
* View on TikTok button show/hide option (Pro)
* Modal content show/hide option (Pro)
* Layout select an option (Pro)
* Three types of layout: Default, Slider, Masonry (Pro)
* You can set the feed image ratio to one of the five types: Landscape, Horizontal, Square, Vertical, an (Pro)
* Gallery background color set
* Overlay color set (Pro)
* Content icon size set
* Button typography (Pro), colors, padding set option
* Pattern set option (Pro)

= 1.0.6 =
* Title and Description responsive device added

= 1.0.5 =
* Feeds are set according to the device option add

= 1.0.4 =
* ShortCode option add (Pro)

= 1.0.3 =
* Share button and load more button color option update

= 1.0.2 =
* Implement licenses System

= 1.0.1 =
* TikTok feed videos and profile Cache time set option (Pro)
* Video per page option problem fix
* All color option reset problem fix

= 1.0.0 =
* Initial Release

== Upgrade Notice ==

= 1.1.0 =
The options that only Pro offers, the shortcode and the usage-data opt-in are removed. Blocks saved with Pro options show the default design.

== Source Code ==

The plugin's source code is public on GitHub: [b-tiktok-feeds](https://github.com/bPlugins/b-tiktok-feeds). The source of this version is at tag [v1.2.0](https://github.com/bPlugins/b-tiktok-feeds/tree/v1.2.0). Versions before 1.1.0 predate this repository, and their source is not in it.

The JavaScript and CSS in `build/` are compiled from the readable source in the `src/` folder of the public repository [github.com/bPlugins/b-tiktok-feeds](https://github.com/bPlugins/b-tiktok-feeds) (tag `v1.2.0`). To build them yourself (Node.js 20 or newer):

1. In an empty folder, clone [b-tiktok-feeds](https://github.com/bPlugins/b-tiktok-feeds) at tag `v1.2.0` into a folder named `b-tiktok-feed`, and the shared bPlugins editor library [bpl-tools](https://github.com/bPlugins/bpl-tools/tree/35b497d28efe4dc308693da48592803bc8f5cde9) into a folder named `bpl-tools` next to it. In that folder, run `git checkout 35b497d28efe4dc308693da48592803bc8f5cde9`.
2. In the `bpl-tools` folder, run `npm install --omit=dev --legacy-peer-deps`.
3. In the `b-tiktok-feed` folder, run `npm install --legacy-peer-deps`, then `npm run build`.

The build uses [@wordpress/scripts](https://www.npmjs.com/package/@wordpress/scripts) (webpack). The release contains every file the build writes.

== External Services ==

Feeds for TikTok reads your videos from the services below. Each one is contacted only for the reason described, and never just because the plugin is active. Requests made by your server carry the User-Agent `FeedsForTikTok/<version>`, so your site's address is not sent in it; like any web request, they tell the service your server's IP address.

= TikTok API (your profile and videos) =
Used only after a site administrator connects a TikTok account with **Add TikTok Account** in the block settings.

* **What is sent:** your server sends your TikTok access token to TikTok and asks for your profile (name, picture, biography, link, verified badge and counts) and your latest videos (ID, cover picture, title and counts), with the number of videos to show and, for Load More, TikTok's position in the list. No data about your users or your visitors is sent.
* **When:** when a page with the block is viewed, or the block is opened in the editor, and the profile kept by the plugin is older than five hours or the videos are older than an hour; when a visitor clicks **Load More** and that page was not read in the last 15 minutes; and after you click **Clear Cache**. If TikTok does not answer, the feed shows the last videos for up to six hours and the last profile for up to a day, and the plugin waits up to ten minutes before asking again. If TikTok refuses the access token, your server asks for a new one and tries once more. **Remove Authorization** deletes the tokens, the videos and the profile from your site; so does deleting the plugin. If My Social Feeds is installed and has not taken over the account yet, deleting this plugin keeps the tokens for it; they also stay while a Pro version is active.
* **Endpoints:** `https://open.tiktokapis.com/v2/user/info/` and `https://open.tiktokapis.com/v2/video/list/`
* **Terms:** https://www.tiktok.com/legal/page/global/tik-tok-developer-terms-of-service/en and https://www.tiktok.com/legal/page/global/terms-of-service/en — **Privacy:** https://www.tiktok.com/legal/page/row/privacy-policy/en

= bPlugins TikTok connector (connecting your account and keeping it connected) =
TikTok gives access tokens only to a registered TikTok app, so the connection runs through bPlugins' TikTok app.

* **What is sent when you connect:** clicking **Add TikTok Account** opens `https://api.bplugins.com/tiktok-landing/` with the address of the post or screen you are editing, a random code and a security code made by your site, and you log in to TikTok there. After you approve, TikTok gives bPlugins' server a code, which it exchanges for your access token and refresh token. It then sends you back to that address with both tokens in the address (the `data` value). Your site saves them and at once redirects to the address without them. The address with the tokens may still appear in your web server's, proxy's or CDN's access log.
* **What is sent to keep the connection:** TikTok's access token lasts a day. When it has run out, or TikTok refuses it, and a feed needs new data, your server sends the refresh token to `https://api.bplugins.com/wp-json/tiktok/v1/refresh-token` and receives a new access token. No other data is sent. If it fails, the plugin waits an hour before asking again.
* **Terms:** https://bplugins.com/terms-of-service/ — **Privacy:** https://bplugins.com/privacy-policy/

= Video pictures, profile picture and the TikTok player (in your visitors' browsers) =
* **What is sent:** on pages that show the block, your visitors' browsers (and yours in the editor) load the video cover pictures and the profile picture from TikTok's servers (such as `*.tiktokcdn.com` and `*.tiktokcdn-us.com`). When a visitor clicks a video, the TikTok player loads from `https://www.tiktok.com/embed/v2/` in the lightbox. Like any web request, this tells TikTok the visitor's IP address and browser, and the TikTok player may use cookies.
* **When:** only on pages that show the block; the player only after a click.
* **Terms:** https://www.tiktok.com/legal/page/global/terms-of-service/en — **Privacy:** https://www.tiktok.com/legal/page/row/privacy-policy/en

= Links in the admin pages =
The pages under **Tools → Feeds for TikTok** send no request on their own. A site is contacted only when you click a link to it, such as the demos on `https://wptiktokfeed.com`, the documentation, or the Pro plans on `https://bplugins.com`, which open in a new tab.

== Third-Party Libraries ==

This plugin bundles the following libraries, compiled into `build/`.

* **React Router 7.18.8** (MIT): moves between the pages under Tools → Feeds for TikTok. https://github.com/remix-run/react-router
* **bpl-tools v3.2.1** (GPL-2.0-or-later): editor controls and the admin pages. In Feeds for TikTok it contacts no server. https://github.com/bPlugins/bpl-tools
* **Font Awesome Free** icons (CC BY 4.0), by Fonticons, Inc.: several icons in the feed, the block settings and the admin pages, such as play, comment and star. Colors and sizes are changed. https://fontawesome.com/license/free
* **Feather** icons (MIT): some icons in the admin pages, such as shield and external link. https://github.com/feathericons/feather
* **Google Material Icons** (Apache 2.0): the pause and full screen icons in the admin pages. https://github.com/google/material-design-icons
