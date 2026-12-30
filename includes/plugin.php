<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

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
			'version'          => B_TIKTOK_FEED_VERSION,
			'ajaxUrl'          => admin_url( 'admin-ajax.php' ),
			'tiktokAuthorized' => false !== get_transient( 'ttp_tiktok_authorized_data' ),
			'nonce'            => wp_create_nonce( 'b_tiktok_feed_fetch' ),
			'clearNonce'       => current_user_can( 'manage_options' ) ? wp_create_nonce( 'b_tiktok_feed_clear' ) : '',
			'canManage'        => current_user_can( 'manage_options' ),
			'adminUrl'         => admin_url(),
			'dataGet'          => current_user_can( 'manage_options' ) ? wp_create_nonce( 'b_tiktok_feed_auth' ) : '',
		] );
	}
}
