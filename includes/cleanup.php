<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Deletes the stored videos, profile and failure marks, but not the tokens. Used by Clear Cache, Remove Authorization and uninstall.php.
return static function () {
	global $wpdb;

	for ( $count = 1; $count <= 20; $count++ ) {
		delete_transient( 'ttp_tiktok_videos_' . $count );
		delete_transient( 'b_tiktok_feed_failed_videos_' . $count );
	}
	delete_transient( 'ttp_tiktok_videos' ); // Stored by version 1.0.0.
	delete_transient( 'ttp_tiktok_user_info' );
	delete_transient( 'ttp_tiktok_refresh_failed' );
	delete_transient( 'b_tiktok_feed_failed_user' );
	delete_transient( 'b_tiktok_feed_paused' );

	// Names with a changing part: Load More pages, failure marks, and the videos stored by versions before 1.1.0.
	// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- WordPress has no function that finds transients by a part of their name.
	$names = $wpdb->get_col( $wpdb->prepare(
		"SELECT option_name FROM {$wpdb->options} WHERE option_name LIKE %s OR option_name LIKE %s",
		$wpdb->esc_like( '_transient_b_tiktok_feed_' ) . '%',
		$wpdb->esc_like( '_transient_' ) . '%' . $wpdb->esc_like( '_ttp_tiktok_videos' )
	) );
	foreach ( $names as $name ) {
		if ( 0 !== strpos( $name, '_transient_timeout_' ) ) {
			delete_transient( substr( $name, strlen( '_transient_' ) ) );
		}
	}
};
