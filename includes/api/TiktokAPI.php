<?php
namespace BTikTokFeed;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Api {

	const USER_INFO_ENDPOINT  = 'https://open.tiktokapis.com/v2/user/info/?fields=';
	const VIDEO_LIST_ENDPOINT = 'https://open.tiktokapis.com/v2/video/list/?fields=';
	const REFRESH_ENDPOINT    = 'https://api.bplugins.com/wp-json/tiktok/v1/refresh-token';

	const USER_INFO_FIELDS  = 'avatar_url,display_name,bio_description,profile_deep_link,is_verified,follower_count,following_count,likes_count';
	const VIDEO_LIST_FIELDS = 'id,title,cover_image_url,like_count,comment_count,view_count';

	const AUTH_DATA    = 'ttp_tiktok_authorized_data';
	const ACCESS_TOKEN = 'ttp_tiktok_access_token';
	const USER_INFO    = 'ttp_tiktok_user_info';
	const VIDEOS       = 'ttp_tiktok_videos_';
	const FIRST_VIDEOS = 'ttp_tiktok_videos';
	const REFRESH_FAIL = 'ttp_tiktok_refresh_failed';
	const FAILED       = 'b_tiktok_feed_failed_';
	const PAUSED       = 'b_tiktok_feed_paused';
	const PAGE         = 'b_tiktok_feed_page_';
	const CLEARED      = 'b_tiktok_feed_cleared';
	const BUSY         = 'b_tiktok_feed_busy_';
	const REFRESHING   = 'b_tiktok_feed_refreshing';

	// A copy of the tokens as an option: an object cache can lose a transient at any time.
	const AUTH_OPTION = 'b_tiktok_feed_auth';

	// The version that last cleaned the stored data.
	const RECORDS = 'b_tiktok_feed_records';

	// Some object caches drop a value at once when it is to last longer than this.
	const CACHE_MAX = 30 * DAY_IN_SECONDS;

	const MAX_COUNT = 20;

	// How long an answer is new, and how long it is kept to show while TikTok does not answer.
	const VIDEOS_NEW  = HOUR_IN_SECONDS;
	const VIDEOS_KEEP = 6 * HOUR_IN_SECONDS;
	const USER_NEW    = 5 * HOUR_IN_SECONDS;
	const USER_KEEP   = DAY_IN_SECONDS;
	const PAGE_KEEP   = 15 * MINUTE_IN_SECONDS;

	// How long to wait after a failure: with an older answer to show, and without one.
	const WAIT_LONG  = 10 * MINUTE_IN_SECONDS;
	const WAIT_SHORT = MINUTE_IN_SECONDS;

	public function __construct() {
		add_action( 'admin_init', [ $this, 'cleanOldRecords' ], 5 );
		add_action( 'admin_init', [ $this, 'saveAuthorization' ] );
		add_filter( 'removable_query_args', [ $this, 'removableArgs' ] );
		add_action( 'wp_ajax_b_tiktok_feed_videos', [ $this, 'ajaxVideos' ] );
		add_action( 'wp_ajax_nopriv_b_tiktok_feed_videos', [ $this, 'ajaxVideos' ] );
		add_action( 'wp_ajax_b_tiktok_feed_nonce', [ $this, 'ajaxNonce' ] );
		add_action( 'wp_ajax_nopriv_b_tiktok_feed_nonce', [ $this, 'ajaxNonce' ] );
		add_action( 'wp_ajax_b_tiktok_feed_clear', [ $this, 'ajaxClear' ] );
	}

	// A plain User-Agent, so the site's address is not sent with the request. No redirects: the tokens go to these addresses only.
	private function request( $args ) {
		return array_merge( [ 'timeout' => 8, 'redirection' => 0, 'user-agent' => 'FeedsForTikTok/' . B_TIKTOK_FEED_VERSION ], $args );
	}

	private function getParam( $name ) {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- each caller checks the nonce first.
		return isset( $_GET[ $name ] ) ? sanitize_text_field( wp_unslash( $_GET[ $name ] ) ) : '';
	}

	// The number of videos is a part of the cache key, so it is always a number of this list.
	private function maxCount() {
		$count = absint( $this->getParam( 'max_count' ) );
		foreach ( range( 1, self::MAX_COUNT ) as $allowed ) {
			if ( $allowed === $count ) {
				return $allowed;
			}
		}
		return $count > self::MAX_COUNT ? self::MAX_COUNT : 9;
	}

	// Videos and profile for a feed on the page. Anyone who can see the feed may ask.
	public function ajaxVideos() {
		if ( ! wp_verify_nonce( $this->getParam( 'nonce' ), 'b_tiktok_feed_fetch' ) ) {
			wp_send_json_error( [
				'code'    => 'expired',
				'message' => __( 'This page is out of date. Please reload it.', 'b-tiktok-feed' ),
			], 403 );
		}

		$count  = $this->maxCount();
		$cursor = preg_replace( '/\D/', '', $this->getParam( 'cursor' ) );
		$key    = $this->getParam( 'cursor_key' );

		if ( ! $cursor ) {
			$videos = $this->getVideos( $count );
		} elseif ( '' === $key ) {
			// The script of an older version, still in a browser's cache, sends no key: its list ends here.
			$videos = [
				'videos'   => [],
				'has_more' => false,
			];
		} elseif ( hash_equals( $this->cursorKey( $count, $cursor ), $key ) ) {
			$videos = $this->getPage( $count, $cursor );
		} else {
			// Load More may only ask for a page that an earlier answer pointed to.
			wp_send_json_error( __( 'Invalid request.', 'b-tiktok-feed' ), 403 );
		}

		wp_send_json( [
			'videos'    => $videos,
			'user_info' => $this->getUserInfo(),
		] );
	}

	// A new nonce for reading the feed, for a page that a page cache kept longer than its nonce lasts. It allows nothing else.
	public function ajaxNonce() {
		nocache_headers();
		wp_send_json_success( wp_create_nonce( 'b_tiktok_feed_fetch' ) );
	}

	// Clear Cache and Remove Authorization in the block settings. Administrators only.
	public function ajaxClear() {
		if ( ! wp_verify_nonce( $this->getParam( 'nonce' ), 'b_tiktok_feed_clear' ) || ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( __( 'You are not allowed to do this.', 'b-tiktok-feed' ), 403 );
		}

		if ( 'unauthorized' === $this->getParam( 'action_type' ) ) {
			// The option first, and once more at the end: a view that runs now may store one from the other.
			delete_option( self::AUTH_OPTION );
			delete_transient( self::AUTH_DATA );
			delete_transient( self::ACCESS_TOKEN );
			delete_option( self::AUTH_OPTION );
		}
		$this->clearCache();

		wp_send_json_success();
	}

	private function clearCache() {
		// Load More pages have this mark in their key, so a page in an object cache is no longer read either. It is set first, so that a
		// view that is waiting for TikTok stores nothing, and again because the deletion takes it along.
		$mark = wp_generate_password( 12, false );
		set_transient( self::CLEARED, $mark, HOUR_IN_SECONDS );
		$delete_stored_data = require B_TIKTOK_FEED_PATH . 'includes/cleanup.php';
		$delete_stored_data();
		set_transient( self::CLEARED, $mark, HOUR_IN_SECONDS );
	}

	// Signs the next page together with the number of videos.
	private function cursorKey( $count, $cursor ) {
		return wp_hash( 'b_tiktok_feed_cursor|' . $count . '|' . $cursor, 'nonce' );
	}

	// Asks TikTok and returns the decoded answer, or an empty array.
	private function fetch( $url, $args = [] ) {
		for ( $try = 1; $try <= 2; $try++ ) {
			if ( get_transient( self::PAUSED ) ) {
				return [];
			}
			$access_token = $this->getAccessToken();
			if ( ! $access_token ) {
				return [];
			}

			$args['headers'] = [
				'Content-Type'  => 'application/json',
				'Authorization' => 'Bearer ' . $access_token,
			];

			$response = wp_remote_request( $url, $this->request( $args ) );
			$status   = (int) wp_remote_retrieve_response_code( $response );
			$data     = json_decode( wp_remote_retrieve_body( $response ), true );
			$error    = is_array( $data ) && isset( $data['error']['code'] ) ? $data['error']['code'] : '';

			if ( 'access_token_invalid' !== $error ) {
				// TikTok is down or asks for fewer requests: leave it alone for a minute.
				if ( ! is_array( $data ) || 429 === $status || $status >= 500 ) {
					set_transient( self::PAUSED, 1, self::WAIT_SHORT );
					return [];
				}
				return $data;
			}

			// The token is refused: drop it, unless another request has already replaced it, and try once with a new one.
			if ( $this->readAgain( self::ACCESS_TOKEN ) === $access_token ) {
				delete_transient( self::ACCESS_TOKEN );
			}
		}

		set_transient( self::PAUSED, 1, self::WAIT_LONG );
		return [];
	}

	// The sanitized videos, or an empty array without an answer. An account without videos is an answer too.
	private function fetchVideos( $count, $cursor = '' ) {
		$body = [ 'max_count' => $count ];
		if ( $cursor ) {
			$body['cursor'] = (int) $cursor;
		}

		$answer = $this->fetch( self::VIDEO_LIST_ENDPOINT . self::VIDEO_LIST_FIELDS, [
			'method' => 'POST',
			'body'   => wp_json_encode( $body ),
		] );
		if ( isset( $answer['error']['code'] ) && 'ok' !== $answer['error']['code'] ) {
			return [];
		}
		if ( isset( $answer['data']['has_more'] ) && ! isset( $answer['data']['videos'] ) ) {
			$answer['data']['videos'] = [];
		}
		return $this->sanitizeVideos( $answer, $count );
	}

	private $mark = null;

	// The stored answer is still new. A version before 1.1.3 stored no time: its answers are only shown while TikTok does not answer.
	private function isNew( $stored ) {
		return is_array( $stored ) && isset( $stored['fresh_until'] ) && $stored['fresh_until'] > time();
	}

	// The mark of the last Clear Cache or Remove Authorization, as it was when this request started.
	private function mark() {
		if ( null === $this->mark ) {
			$this->mark = get_transient( self::CLEARED );
		}
		return $this->mark;
	}

	// False if Remove Authorization or Clear Cache ran while TikTok was asked: that answer is not stored.
	private function isSameMark( $mark ) {
		return $this->readAgain( self::CLEARED ) === $mark;
	}

	// Whether this view should ask TikTok. While one view asks, the others show the older copy.
	private function mayFetch( $name, $stored, $has_copy ) {
		if ( ( $has_copy && $this->isNew( $stored ) ) || get_transient( self::FAILED . $name ) ) {
			return false;
		}
		if ( $has_copy && get_transient( self::BUSY . $name ) ) {
			return false;
		}
		set_transient( self::BUSY . $name, 1, 45 );
		return true;
	}

	// Remembers a failure, so that TikTok is not asked for the same thing on every view.
	private function setFailed( $name, $has_copy ) {
		// Another request is getting a new token right now, so the next view may succeed.
		if ( get_transient( self::REFRESHING ) ) {
			return;
		}
		set_transient( self::FAILED . $name, 1, $has_copy ? self::WAIT_LONG : self::WAIT_SHORT );
	}

	// The first videos of a feed. Stored values are sanitized on the way out too, as an older version may have stored them.
	private function getVideos( $count ) {
		$stored = get_transient( self::VIDEOS . $count );
		$videos = $this->sanitizeVideos( [ 'data' => $stored ], $count );

		if ( $this->mayFetch( 'videos_' . $count, $stored, (bool) $videos ) ) {
			$mark = $this->mark();
			$new  = $this->fetchVideos( $count );
			delete_transient( self::BUSY . 'videos_' . $count );
			if ( $new ) {
				$videos = $new;
				if ( $this->isSameMark( $mark ) ) {
					set_transient( self::VIDEOS . $count, $new + [ 'fresh_until' => time() + self::VIDEOS_NEW ], self::VIDEOS_KEEP );
				}
			} else {
				$this->setFailed( 'videos_' . $count, (bool) $videos );
			}
		}

		return $this->signNextPage( $videos, $count );
	}

	// One Load More page. Without an answer the result is empty; a page without videos has has_more set to false.
	private function getPage( $count, $cursor ) {
		$mark = $this->mark();
		$name = md5( $count . '|' . $cursor . '|' . $mark );
		$page = $this->sanitizeVideos( [ 'data' => get_transient( self::PAGE . $name ) ], $count );

		if ( ! $page && ! get_transient( self::FAILED . $name ) ) {
			$page = $this->fetchVideos( $count, $cursor );
			if ( $page ) {
				// A page that points to itself would never end.
				if ( isset( $page['cursor'] ) && (string) $page['cursor'] === $cursor ) {
					$page['has_more'] = false;
				}
				if ( $this->isSameMark( $mark ) ) {
					set_transient( self::PAGE . $name, $page, self::PAGE_KEEP );
				}
			} else {
				$this->setFailed( $name, false );
			}
		}

		return $this->signNextPage( $page, $count );
	}

	// Only a page that has a next page gets the key to ask for it.
	private function signNextPage( $videos, $count ) {
		if ( ! empty( $videos['has_more'] ) && ! empty( $videos['cursor'] ) ) {
			$videos['cursor_key'] = $this->cursorKey( $count, $videos['cursor'] );
		}
		return $videos;
	}

	private function getUserInfo() {
		$stored    = get_transient( self::USER_INFO );
		$user_info = $this->sanitizeUserInfo( [ 'data' => $stored ] );

		if ( $this->mayFetch( 'user', $stored, (bool) $user_info ) ) {
			$mark = $this->mark();
			$new  = $this->sanitizeUserInfo( $this->fetch( self::USER_INFO_ENDPOINT . self::USER_INFO_FIELDS ) );
			delete_transient( self::BUSY . 'user' );
			if ( $new ) {
				$user_info = $new;
				if ( $this->isSameMark( $mark ) ) {
					set_transient( self::USER_INFO, $new + [ 'fresh_until' => time() + self::USER_NEW ], self::USER_KEEP );
				}
			} else {
				$this->setFailed( 'user', (bool) $user_info );
			}
		}

		return $user_info;
	}

	// The video list from TikTok's response: at most $count videos and only the fields the plugin asks for, each sanitized for its type.
	private function sanitizeVideos( $response, $count ) {
		// A stored value may be anything, also an object.
		$data = is_array( $response ) && isset( $response['data'] ) ? $response['data'] : [];
		if ( ! is_array( $data ) || ! isset( $data['videos'] ) || ! is_array( $data['videos'] ) ) {
			return [];
		}

		$videos = [];
		foreach ( array_slice( $data['videos'], 0, $count ) as $video ) {
			$video = $this->sanitizeFields( $video, [
				'id'              => 'digits',
				'title'           => 'text',
				'cover_image_url' => 'url',
				'like_count'      => 'int',
				'comment_count'   => 'int',
				'view_count'      => 'int',
			] );
			if ( ! empty( $video['id'] ) ) {
				$videos[] = $video;
			}
		}

		$paging = $this->sanitizeFields( $data, [
			'cursor'   => 'int',
			'has_more' => 'bool',
		] );

		return array_merge( [
			'videos'   => $videos,
			'has_more' => false,
		], $paging );
	}

	// The profile from TikTok's response, sanitized in the same way.
	private function sanitizeUserInfo( $response ) {
		$data = is_array( $response ) && isset( $response['data'] ) ? $response['data'] : [];
		$user = $this->sanitizeFields( is_array( $data ) && isset( $data['user'] ) ? $data['user'] : [], [
			'avatar_url'        => 'url',
			'display_name'      => 'text',
			'bio_description'   => 'textarea',
			'profile_deep_link' => 'url',
			'is_verified'       => 'bool',
			'follower_count'    => 'int',
			'following_count'   => 'int',
			'likes_count'       => 'int',
		] );

		return $user ? [ 'user' => $user ] : [];
	}

	// The connected account's tokens, sanitized in the same way. My Social Feeds needs open_id when it takes over the account.
	private function sanitizeAuth( $data ) {
		return $this->sanitizeFields( $data, [
			'access_token'  => 'token',
			'refresh_token' => 'token',
			'open_id'       => 'text',
		] );
	}

	// JSON text. sanitize_text_field() would cut it at a < and drop %41 and the like, so both are written as JSON escapes first: the values stay as they came.
	public function sanitizeJson( $json ) {
		return sanitize_text_field( str_replace( [ '<', '%' ], [ '\u003c', '\u0025' ], (string) $json ) );
	}

	// How long the refresh token lasts: what TikTok says, up to a year.
	private function expiry( $data ) {
		$seconds = isset( $data['refresh_expires_in'] ) && is_numeric( $data['refresh_expires_in'] ) ? (int) $data['refresh_expires_in'] : 0;
		return $seconds > 0 ? min( $seconds, YEAR_IN_SECONDS ) : YEAR_IN_SECONDS;
	}

	// Keeps only the listed fields. A value that is not a scalar is dropped.
	private function sanitizeFields( $data, $fields ) {
		$clean = [];
		if ( ! is_array( $data ) ) {
			return $clean;
		}

		foreach ( $fields as $key => $type ) {
			if ( ! isset( $data[ $key ] ) || ! is_scalar( $data[ $key ] ) ) {
				continue;
			}
			$value = $data[ $key ];

			switch ( $type ) {
				case 'int':
					$clean[ $key ] = absint( $value );
					break;
				case 'bool':
					$clean[ $key ] = rest_sanitize_boolean( $value );
					break;
				case 'url':
					$clean[ $key ] = preg_match( '~^https://.{1,2040}$~iD', (string) $value ) ? esc_url_raw( (string) $value, [ 'https' ] ) : '';
					break;
				case 'digits':
					$clean[ $key ] = substr( preg_replace( '/\D/', '', (string) $value ), 0, 30 );
					break;
				case 'token':
					$clean[ $key ] = preg_match( '/^[A-Za-z0-9._~+\/=!*-]{10,2048}$/D', (string) $value ) ? (string) $value : '';
					break;
				case 'textarea':
					$clean[ $key ] = mb_substr( sanitize_textarea_field( (string) $value ), 0, 1000 );
					break;
				default:
					$clean[ $key ] = mb_substr( sanitize_text_field( (string) $value ), 0, 500 );
			}
		}

		return $clean;
	}

	// Reads a transient that another request may have changed since this one started.
	private function readAgain( $name ) {
		if ( wp_using_ext_object_cache() ) {
			return wp_cache_get( $name, 'transient', true );
		}
		$this->forget( '_transient_' . $name );
		$this->forget( '_transient_timeout_' . $name );
		return get_transient( $name );
	}

	// The next get_option() asks the database again.
	private function forget( $option ) {
		wp_cache_delete( $option, 'options' );
		wp_cache_delete( 'notoptions', 'options' );
	}

	private function storeAuth( $auth, $seconds ) {
		// The access token has its own record.
		unset( $auth['access_token'] );
		$this->setAuthTransient( $auth, $seconds );
		$this->storeCopy( $auth, $seconds );
	}

	private function storeCopy( $auth, $seconds ) {
		update_option( self::AUTH_OPTION, [
			'auth'       => $auth,
			'expires'    => time() + $seconds,
			// My Social Feeds had its turn before this account was connected, so it does not take this one over.
			'after_move' => $this->hasMoved(),
		], false );
	}

	private function setAuthTransient( $auth, $seconds ) {
		set_transient( self::AUTH_DATA, $auth, wp_using_ext_object_cache() ? min( $seconds, self::CACHE_MAX ) : $seconds );
	}

	// My Social Feeds, which includes the Pro version, sets this when it first runs, also when there was no account to take over.
	private function hasMoved() {
		return get_option( 'ttp_tiktok_accounts_migrated' ) || get_option( 'msfbp_tiktok_accounts_migrated' );
	}

	// The connected account's tokens, sanitized. The transient counts, as Pro and older versions use it. If it is gone before its time,
	// it is stored again from the option.
	private function getAuth() {
		$auth = $this->sanitizeAuth( get_transient( self::AUTH_DATA ) );
		if ( ! empty( $auth['refresh_token'] ) ) {
			return $auth;
		}

		$auth = $this->readCopy();
		if ( ! $auth ) {
			return [];
		}
		$this->setAuthTransient( $auth['auth'], $auth['left'] );
		// Remove Authorization ran a moment ago.
		$this->forget( self::AUTH_OPTION );
		if ( ! get_option( self::AUTH_OPTION ) ) {
			delete_transient( self::AUTH_DATA );
			return [];
		}
		return $auth['auth'];
	}

	// The option holds a list with the tokens and a time.
	private function isCopy( $copy ) {
		return is_array( $copy ) && isset( $copy['auth'], $copy['expires'] ) && is_array( $copy['auth'] ) && is_scalar( $copy['expires'] );
	}

	// The copy in the option, if it can still be used.
	private function readCopy() {
		$copy = get_option( self::AUTH_OPTION );
		if ( ! $this->isCopy( $copy ) ) {
			return [];
		}
		$left = isset( $copy['expires'] ) ? (int) $copy['expires'] - time() : 0;
		$auth = isset( $copy['auth'] ) ? $this->sanitizeAuth( $copy['auth'] ) : [];
		if ( $left <= 0 || empty( $auth['refresh_token'] ) ) {
			return [];
		}
		if ( empty( $copy['after_move'] ) && $this->hasMoved() ) {
			// My Social Feeds ran since this account was connected and keeps the accounts now, or its user removed this one there. This copy
			// is never used again.
			delete_option( self::AUTH_OPTION );
			return [];
		}
		return [
			'auth' => $auth,
			'left' => $left,
		];
	}

	// Once after each update: cleans the values that an older version stored as they came, and stores the copy of the tokens if there is
	// none. Only the unused video list of version 1.0.0 is deleted, and every time limit stays. admin_init also runs for each request of a feed.
	public function cleanOldRecords() {
		global $wpdb;
		// While another request gets a new token, its answer must not be overwritten: the next request does this.
		if ( B_TIKTOK_FEED_VERSION === get_option( self::RECORDS ) || get_transient( self::REFRESHING ) ) {
			return;
		}

		$this->cleanAuth();
		foreach ( range( 1, self::MAX_COUNT ) as $count ) {
			$stored = get_transient( self::VIDEOS . $count );
			$this->storeClean( self::VIDEOS . $count, $stored, $this->sanitizeVideos( [ 'data' => $stored ], $count ), self::VIDEOS_KEEP );
		}
		$stored = get_transient( self::USER_INFO );
		$this->storeClean( self::USER_INFO, $stored, $this->sanitizeUserInfo( [ 'data' => $stored ] ), self::USER_KEEP );

		// The video list of version 1.0.0 has no key in its name, so the search below does not find it. Nothing reads it.
		delete_transient( self::FIRST_VIDEOS );

		// Video lists of versions before 1.1.0. Nothing reads them, but some never expire.
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- WordPress has no function that finds transients by a part of their name.
		$names = $wpdb->get_col( $wpdb->prepare(
			"SELECT option_name FROM {$wpdb->options} WHERE option_name LIKE %s AND option_name NOT LIKE %s",
			$wpdb->esc_like( '_transient_' ) . '%' . $wpdb->esc_like( '_ttp_tiktok_videos' ),
			$wpdb->esc_like( '_transient_timeout_' ) . '%'
		) );
		foreach ( $names as $name ) {
			update_option( $name, $this->sanitizeVideos( [ 'data' => get_option( $name ) ], PHP_INT_MAX ) );
		}

		update_option( self::RECORDS, B_TIKTOK_FEED_VERSION, true );
	}

	// The tokens: only what the plugin needs stays in the record, and the option gets its copy.
	private function cleanAuth() {
		$stored = get_transient( self::ACCESS_TOKEN );
		if ( $stored ) {
			$this->storeClean( self::ACCESS_TOKEN, $stored, is_scalar( $stored ) ? substr( sanitize_text_field( (string) $stored ), 0, 2048 ) : '', HOUR_IN_SECONDS );
		}

		// A copy that cannot be used is stored again below from the record of the tokens.
		$copy = get_option( self::AUTH_OPTION );
		if ( $copy && ! $this->isCopy( $copy ) ) {
			delete_option( self::AUTH_OPTION );
		}

		$stored = $this->readAgain( self::AUTH_DATA );
		if ( ! $stored ) {
			return;
		}
		// Anything but a list of fields becomes an empty record.
		$auth = $this->sanitizeAuth( $stored );
		unset( $auth['access_token'] );
		$this->storeClean( self::AUTH_DATA, $stored, $auth, self::CACHE_MAX );

		if ( ! empty( $auth['refresh_token'] ) && ! get_option( self::AUTH_OPTION ) ) {
			$ends = wp_using_ext_object_cache() ? 0 : (int) get_option( '_transient_timeout_' . self::AUTH_DATA );
			$this->storeCopy( $auth, $ends > time() ? $ends - time() : YEAR_IN_SECONDS );
			// Remove Authorization ran a moment ago.
			if ( ! $this->readAgain( self::AUTH_DATA ) ) {
				delete_option( self::AUTH_OPTION );
			}
		}
	}

	// Replaces a stored value by its clean version, if they differ. The time limit stays, except in an object cache, which does not tell it.
	private function storeClean( $name, $stored, $clean, $keep ) {
		if ( ! $stored ) {
			return;
		}
		// The time that this version stores along with an answer.
		if ( is_array( $stored ) && is_array( $clean ) && isset( $stored['fresh_until'] ) ) {
			$clean['fresh_until'] = (int) $stored['fresh_until'];
		}
		if ( $clean === $stored ) {
			return;
		}
		if ( wp_using_ext_object_cache() ) {
			set_transient( $name, $clean, $keep );
		} else {
			update_option( '_transient_' . $name, $clean );
		}
	}

	public function isConnected() {
		return (bool) $this->getAuth();
	}

	// The access token lasts a day. When it has run out, bPlugins' TikTok app swaps the refresh token for a new one.
	private function getAccessToken() {
		// Sanitized here too, as version 1.0.25 stored the tokens as they came.
		$stored = $this->sanitizeAuth( [ 'access_token' => get_transient( self::ACCESS_TOKEN ) ] );
		if ( ! empty( $stored['access_token'] ) ) {
			return $stored['access_token'];
		}

		$auth = $this->getAuth();
		if ( empty( $auth['refresh_token'] ) || get_transient( self::REFRESH_FAIL ) ) {
			return false;
		}

		// One request at a time: TikTok may accept a refresh token only once.
		if ( get_transient( self::REFRESHING ) ) {
			return false;
		}
		set_transient( self::REFRESHING, 1, 30 );

		$response = wp_remote_post( self::REFRESH_ENDPOINT, $this->request( [
			'timeout' => 20,
			'body'    => [ 'refresh_token' => $auth['refresh_token'] ],
		] ) );
		$response = json_decode( wp_remote_retrieve_body( $response ), true );

		$tokens   = $this->sanitizeAuth( $response );
		delete_transient( self::REFRESHING );

		// The account was removed or connected again in the meantime: leave that as it is.
		// An object cache that was cleared is no reason to lose the new tokens: then the option tells.
		$this->forget( self::AUTH_OPTION );
		$current = $this->sanitizeAuth( $this->readAgain( self::AUTH_DATA ) );
		if ( empty( $current['refresh_token'] ) ) {
			$current = $this->readCopy()['auth'] ?? [];
		}
		if ( empty( $current['refresh_token'] ) || $current['refresh_token'] !== $auth['refresh_token'] ) {
			return false;
		}

		// After a failed refresh, wait an hour before asking again.
		if ( empty( $tokens['access_token'] ) ) {
			set_transient( self::REFRESH_FAIL, 1, HOUR_IN_SECONDS );
			return false;
		}

		$access_token = $tokens['access_token'];
		set_transient( self::ACCESS_TOKEN, $access_token, 20 * HOUR_IN_SECONDS );

		if ( ! empty( $tokens['refresh_token'] ) ) {
			$auth['refresh_token'] = $tokens['refresh_token'];
			$this->storeAuth( $auth, $this->expiry( $response ) );
		}

		return $access_token;
	}

	// After "Add TikTok Account", TikTok and bPlugins' TikTok app send the administrator back to the editor with the tokens.
	public function saveAuthorization() {
		if ( ! isset( $_GET['nonce'] ) || ! current_user_can( 'manage_options' ) ) {
			return;
		}
		if ( ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_GET['nonce'] ) ), 'b_tiktok_feed_auth' ) ) {
			$this->connectFailed();
			return;
		}
		if ( ! isset( $_GET['data'] ) || ! is_string( $_GET['data'] ) ) {
			$this->connectFailed( true );
			return;
		}

		// JSON with the tokens. sanitizeAuth() below checks each field that is kept.
		$data = json_decode( (string) filter_var( wp_unslash( $_GET['data'] ), FILTER_CALLBACK, [ 'options' => [ $this, 'sanitizeJson' ] ] ), true );
		if ( isset( $data['data'] ) ) {
			$data = $data['data'];
		}

		$auth = $this->sanitizeAuth( $data );
		if ( empty( $auth['access_token'] ) || empty( $auth['refresh_token'] ) ) {
			$this->connectFailed( true );
			return;
		}

		$this->storeAuth( $auth, $this->expiry( $data ) );
		set_transient( self::ACCESS_TOKEN, $auth['access_token'], 20 * HOUR_IN_SECONDS );
		delete_transient( self::REFRESH_FAIL );
		$this->clearCache();

		// Take the tokens out of the address bar and the browser history.
		wp_safe_redirect( remove_query_arg( [ 'data', 'nonce', 'state' ] ) );
		exit;
	}

	// Goes back to the clean address, where the editor shows a message. Without a valid nonce, only on the screens that have the block, and
	// only with the 15 characters that "Add TikTok Account" sends as state: other plugins use these names as well.
	private function connectFailed( $is_own = false ) {
		global $pagenow;
		$screens = [ 'post.php', 'post-new.php', 'site-editor.php', 'widgets.php', 'customize.php' ];
		if ( ! $is_own && ( ! in_array( $pagenow, $screens, true ) || ! preg_match( '/^[A-Za-z0-9]{15}$/D', $this->getParam( 'state' ) ) ) ) {
			return;
		}
		$address = remove_query_arg( [ 'data', 'nonce', 'state', 'error', 'error_description', 'error_type' ] );
		wp_safe_redirect( add_query_arg( 'b_tiktok_feed_connect', 'failed', $address ) );
		exit;
	}

	public function isConnectFailed() {
		return current_user_can( 'manage_options' ) && 'failed' === $this->getParam( 'b_tiktok_feed_connect' );
	}

	// WordPress takes this out of the address bar, so a reload does not show the message again.
	public function removableArgs( $args ) {
		$args[] = 'b_tiktok_feed_connect';
		return $args;
	}
}
