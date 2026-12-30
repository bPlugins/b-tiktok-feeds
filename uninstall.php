<?php
if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

$b_tiktok_feed_main = realpath( __DIR__ . '/index.php' );
// With WP-CLI this copy can still be loaded while it is deleted.
$b_tiktok_feed_is_loaded = defined( 'B_TIKTOK_FEED_FILE' ) && realpath( B_TIKTOK_FEED_FILE ) === $b_tiktok_feed_main;

// Another copy of this plugin is active and uses the same data: keep all of it.
if ( defined( 'B_TIKTOK_FEED_FILE' ) && ! $b_tiktok_feed_is_loaded ) {
	return;
}

if ( ! function_exists( 'get_plugins' ) ) {
	require_once ABSPATH . 'wp-admin/includes/plugin.php';
}

// The other plugins that are really there: the list may still name one that was deleted a moment ago.
clearstatcache( true );
$b_tiktok_feed_successor = false;
$b_tiktok_feed_no_heir   = [];
foreach ( get_plugins() as $b_tiktok_feed_file => $b_tiktok_feed_data ) {
	$b_tiktok_feed_path = realpath( WP_PLUGIN_DIR . '/' . $b_tiktok_feed_file );
	if ( ! $b_tiktok_feed_path || $b_tiktok_feed_path === $b_tiktok_feed_main ) {
		continue;
	}
	// My Social Feeds, which includes the Pro version.
	if ( in_array( $b_tiktok_feed_file, [ 'my-social-feeds/my-social-feeds.php', 'my-social-feeds-pro/my-social-feeds.php' ], true ) ) {
		$b_tiktok_feed_successor = true;
	}
	// Another copy, or a Pro version.
	if ( 'b-tiktok-feed' === $b_tiktok_feed_data['TextDomain'] || 0 === strpos( $b_tiktok_feed_file, 'b-tiktok-feed' ) ) {
		// From 1.2.0 on it deletes all of the data itself when it is deleted, so the last copy does it. It may be active on another site
		// of the network.
		if ( version_compare( $b_tiktok_feed_data['Version'], '1.2.0', '>=' ) && is_file( dirname( $b_tiktok_feed_path ) . '/uninstall.php' ) ) {
			return;
		}
		// Older ones and Pro do not: the tokens stay only on the sites where it is active.
		$b_tiktok_feed_no_heir[] = $b_tiktok_feed_file;
	}
}

// An active Pro version, which defines btf_fs, uses the same tokens. This plugin defines btf_fs too.
$b_tiktok_feed_has_pro            = function_exists( 'btf_fs' ) && ! $b_tiktok_feed_is_loaded;
$b_tiktok_feed_delete_stored_data = require __DIR__ . '/includes/cleanup.php';

// Deletes the TikTok tokens and the stored videos and profile of the current site.
$b_tiktok_feed_uninstall_site = static function () use ( $b_tiktok_feed_delete_stored_data, $b_tiktok_feed_successor, $b_tiktok_feed_no_heir, $b_tiktok_feed_has_pro ) {
	$b_tiktok_feed_delete_stored_data();
	delete_option( 'b_tiktok_feed_auth' );
	delete_option( 'b_tiktok_feed_records' );

	// My Social Feeds takes over the connected account when it first runs. Until then the tokens stay.
	$is_taken_over = get_option( 'msfbp_tiktok_accounts_migrated' ) || get_option( 'ttp_tiktok_accounts_migrated' );
	$is_used       = $b_tiktok_feed_has_pro || array_filter( $b_tiktok_feed_no_heir, 'is_plugin_active' );
	if ( ! $is_used && ( ! $b_tiktok_feed_successor || $is_taken_over ) ) {
		delete_transient( 'ttp_tiktok_authorized_data' );
		delete_transient( 'ttp_tiktok_access_token' );
	}
};

if ( is_multisite() ) {
	foreach ( get_sites( [
		'fields' => 'ids',
		'number' => 0,
	] ) as $b_tiktok_feed_site ) {
		switch_to_blog( $b_tiktok_feed_site );
		$b_tiktok_feed_uninstall_site();
		restore_current_blog();
	}
} else {
	$b_tiktok_feed_uninstall_site();
}
