<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class B_TikTok_Feed {

	private static $instance;
	private $api;
	private $has_data = false;

	public static function get_instance() {
		if ( ! self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	private function __construct() {
		$this->api = new BTikTokFeed\Api();

		add_action( 'init', [ $this, 'onInit' ] );
		add_action( 'enqueue_block_editor_assets', [ $this, 'addScriptData' ] );
	}

	public function onInit() {
		// Data for the block's scripts, which list b-tiktok-feed-data in block.json.
		wp_register_script( 'b-tiktok-feed-data', false, [], B_TIKTOK_FEED_VERSION, false );
		register_block_type( B_TIKTOK_FEED_PATH . 'build' );
	}

	// Called in the editor and by render.php, so a page without the block reads nothing.
	public function addScriptData() {
		if ( $this->has_data ) {
			return;
		}
		$this->has_data = true;
		// Only the block settings need the two codes: a page of the site never holds them, also not for an administrator.
		$can_manage = is_admin() && current_user_can( 'manage_options' );

		wp_localize_script( 'b-tiktok-feed-data', 'bTikTokFeedData', [
			'version'          => B_TIKTOK_FEED_VERSION,
			'ajaxUrl'          => admin_url( 'admin-ajax.php' ),
			'tiktokAuthorized' => $this->api->isConnected(),
			'nonce'            => wp_create_nonce( 'b_tiktok_feed_fetch' ),
			'clearNonce'       => $can_manage ? wp_create_nonce( 'b_tiktok_feed_clear' ) : '',
			'connectFailed'    => $this->api->isConnectFailed(),
			'canManage'        => $can_manage,
			'adminUrl'         => admin_url(),
			'dataGet'          => $can_manage ? wp_create_nonce( 'b_tiktok_feed_auth' ) : '',
		] );
	}
}
