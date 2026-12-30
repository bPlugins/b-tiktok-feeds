<?php
if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

require_once __DIR__ . '/includes/cleanup.php';

// Deletes the TikTok tokens and the stored videos and profile of the current site.
function b_tiktok_feed_uninstall_site() {
	b_tiktok_feed_delete_stored_data();
	delete_option( 'b_tiktok_feed_auth' );

	// My Social Feeds, which includes the Pro version, takes over the connected account when it first runs. Until then the tokens stay.
	if ( ! function_exists( 'get_plugins' ) ) {
		require_once ABSPATH . 'wp-admin/includes/plugin.php';
	}
	$plugins       = get_plugins();
	$has_successor = isset( $plugins['my-social-feeds/my-social-feeds.php'] ) || isset( $plugins['my-social-feeds-pro/my-social-feeds.php'] );
	$is_taken_over = get_option( 'msfbp_tiktok_accounts_migrated' ) || get_option( 'ttp_tiktok_accounts_migrated' );
	// An active Pro version, which defines btf_fs, uses the same tokens.
	if ( ! function_exists( 'btf_fs' ) && ( ! $has_successor || $is_taken_over ) ) {
		delete_transient( 'ttp_tiktok_authorized_data' );
		delete_transient( 'ttp_tiktok_access_token' );
	}
}

if ( is_multisite() ) {
	foreach ( get_sites( [
		'fields' => 'ids',
		'number' => 0,
	] ) as $b_tiktok_feed_site ) {
		switch_to_blog( $b_tiktok_feed_site );
		b_tiktok_feed_uninstall_site();
		restore_current_blog();
	}
} else {
	b_tiktok_feed_uninstall_site();
}
