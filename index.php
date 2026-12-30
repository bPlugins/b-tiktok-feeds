<?php
/**
 * Plugin Name: Feeds for TikTok – Display Video Feeds in Grid Layouts
 * Plugin URI: https://bplugins.com/products/tiktok-feed/
 * Description: Show your TikTok profile and videos on your website with a block.
 * Version: 1.2.0
 * Requires at least: 6.5
 * Requires PHP: 7.4
 * Author: bPlugins
 * Author URI: https://bplugins.com
 * License: GPLv3 or later
 * License URI: https://www.gnu.org/licenses/gpl-3.0.html
 * Text Domain: b-tiktok-feed
 *
 * Bundled icons: Font Awesome Free (CC BY 4.0), Feather (MIT) and Google Material Icons (Apache 2.0). See readme.txt.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// The Pro plugin loads first and has everything this one has; while it is loaded, this plugin stands aside.
if ( function_exists( 'btf_fs' ) ) {
	return;
}

define( 'B_TIKTOK_FEED_VERSION', '1.2.0' );
define( 'B_TIKTOK_FEED_FILE', __FILE__ );
define( 'B_TIKTOK_FEED_URL', plugin_dir_url( __FILE__ ) );
define( 'B_TIKTOK_FEED_PATH', plugin_dir_path( __FILE__ ) );

// The classes are in their own files: PHP would declare a class of this file before the check above can return.
require_once B_TIKTOK_FEED_PATH . 'includes/pro-handoff.php';

if ( ! function_exists( 'btf_fs' ) ) {
	// phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedFunctionFound -- The Pro plugin looks for this exact name.
	function btf_fs() {
		static $b_tiktok_feed_handoff = null;
		if ( null === $b_tiktok_feed_handoff ) {
			$b_tiktok_feed_handoff = new B_TikTok_Feed_Pro_Handoff();
		}
		return $b_tiktok_feed_handoff;
	}
}

require_once B_TIKTOK_FEED_PATH . 'includes/attributes.php';
require_once B_TIKTOK_FEED_PATH . 'includes/cleanup.php';
require_once B_TIKTOK_FEED_PATH . 'includes/api/TiktokAPI.php';
require_once B_TIKTOK_FEED_PATH . 'includes/admin-menu.php';
require_once B_TIKTOK_FEED_PATH . 'includes/plugin.php';

B_TikTok_Feed::get_instance();
