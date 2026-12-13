<?php
/**
 * Plugin Name: Feeds for TikTok – Display Video Feeds in Grid Layouts
 * Plugin URI: https://wptiktokfeed.com/
 * Description: Show your TikTok profile and videos on your website with a block.
 * Version: 1.1.0
 * Requires at least: 6.5
 * Requires PHP: 7.4
 * Author: bPlugins
 * Author URI: https://bplugins.com
 * License: GPLv3 or later
 * License URI: https://www.gnu.org/licenses/gpl-3.0.html
 * Text Domain: b-tiktok-feed
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// The Pro plugin loads first and has everything this one has; while it is loaded, this plugin stands aside.
if ( function_exists( 'btf_fs' ) ) {
	return;
}

define( 'B_TIKTOK_FEED_VERSION', '1.1.0' );
define( 'B_TIKTOK_FEED_FILE', __FILE__ );
define( 'B_TIKTOK_FEED_URL', plugin_dir_url( __FILE__ ) );
define( 'B_TIKTOK_FEED_PATH', plugin_dir_path( __FILE__ ) );

// The Pro plugin looks for btf_fs() and calls set_basename() on it when it is activated: this plugin then deactivates itself.
if ( ! class_exists( 'B_TikTok_Feed_Pro_Handoff' ) ) {
	class B_TikTok_Feed_Pro_Handoff {
		public function set_basename() {
			if ( ! function_exists( 'deactivate_plugins' ) ) {
				require_once ABSPATH . 'wp-admin/includes/plugin.php';
			}
			deactivate_plugins( plugin_basename( B_TIKTOK_FEED_FILE ) );
		}
	}
}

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
require_once B_TIKTOK_FEED_PATH . 'includes/api/TiktokAPI.php';
require_once B_TIKTOK_FEED_PATH . 'includes/admin-menu.php';

if ( ! class_exists( 'B_TikTok_Feed' ) ) {
	class B_TikTok_Feed {

		private static $instance;

		public static function get_instance() {
			if ( ! self::$instance ) {
				self::$instance = new self();
			}
			return self::$instance;
		}

		private function __construct() {
			new BTikTokFeed\Api();

			add_action( 'init', [ $this, 'onInit' ] );
			add_action( 'enqueue_block_assets', [ $this, 'registerAssets' ] );
		}

		public function onInit() {
			register_block_type( B_TIKTOK_FEED_PATH . 'build' );
		}

		// Data for the block's scripts, which list b-tiktok-feed-data in block.json; it is printed only where the block is.
		public function registerAssets() {
			wp_register_script( 'b-tiktok-feed-data', false, [], B_TIKTOK_FEED_VERSION, false );

			wp_localize_script( 'b-tiktok-feed-data', 'bTikTokFeedData', [
				'ajaxUrl'          => admin_url( 'admin-ajax.php' ),
				'tiktokAuthorized' => false !== get_transient( 'ttp_tiktok_authorized_data' ),
				'nonce'            => wp_create_nonce( 'b_tiktok_feed_fetch' ),
				'canManage'        => current_user_can( 'manage_options' ),
				'adminUrl'         => admin_url(),
				'dataGet'          => current_user_can( 'manage_options' ) ? wp_create_nonce( 'b_tiktok_feed_auth' ) : '',
			] );
		}
	}

	B_TikTok_Feed::get_instance();
}
