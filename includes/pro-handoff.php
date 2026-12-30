<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// The Pro plugin looks for btf_fs() and calls set_basename() on it when it is activated: this plugin then deactivates itself.
class B_TikTok_Feed_Pro_Handoff {
	public function set_basename() {
		if ( ! function_exists( 'deactivate_plugins' ) ) {
			require_once ABSPATH . 'wp-admin/includes/plugin.php';
		}
		deactivate_plugins( plugin_basename( B_TIKTOK_FEED_FILE ) );
	}
}
