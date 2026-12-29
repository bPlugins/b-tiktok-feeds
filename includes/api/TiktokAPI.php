<?php
namespace BTikTokFeed;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( __NAMESPACE__ . '\Api' ) ) {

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
		const REFRESH_FAIL = 'ttp_tiktok_refresh_failed';
		const FETCH_FAIL   = 'ttp_tiktok_fetch_failed_';
		const PAGE         = 'ttp_tiktok_page_';
		const CLEARED      = 'ttp_tiktok_cleared';

		const MAX_COUNT       = 20;
		const VIDEO_CACHE     = HOUR_IN_SECONDS;
		const USER_INFO_CACHE = 5 * HOUR_IN_SECONDS;
		const PAGE_CACHE      = 15 * MINUTE_IN_SECONDS;
		const FAIL_CACHE      = 10 * MINUTE_IN_SECONDS;

		public function __construct() {
			add_action( 'admin_init', [ $this, 'saveAuthorization' ] );
			add_action( 'wp_ajax_b_tiktok_feed_videos', [ $this, 'ajaxVideos' ] );
			add_action( 'wp_ajax_nopriv_b_tiktok_feed_videos', [ $this, 'ajaxVideos' ] );
			add_action( 'wp_ajax_b_tiktok_feed_clear', [ $this, 'ajaxClear' ] );
		}

		// A plain User-Agent, so the site's address is not sent with the request.
		private function request( $args ) {
			return array_merge( [ 'timeout' => 8, 'user-agent' => 'FeedsForTikTok/' . B_TIKTOK_FEED_VERSION ], $args );
		}

		private function getParam( $name ) {
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- each caller checks the nonce first.
			return isset( $_GET[ $name ] ) ? sanitize_text_field( wp_unslash( $_GET[ $name ] ) ) : '';
		}

		private function maxCount() {
			$count = absint( $this->getParam( 'max_count' ) );
			return $count ? min( $count, self::MAX_COUNT ) : 9;
		}

		// Videos and profile for a feed on the page. Anyone who can see the feed may ask.
		public function ajaxVideos() {
			if ( ! wp_verify_nonce( $this->getParam( 'nonce' ), 'b_tiktok_feed_fetch' ) ) {
				wp_send_json_error( 'invalid nonce', 403 );
			}

			// Load More may only ask for a page that an earlier answer pointed to.
			$cursor = preg_replace( '/\D/', '', $this->getParam( 'cursor' ) );
			if ( $cursor && ! hash_equals( $this->cursorKey( $cursor ), $this->getParam( 'cursor_key' ) ) ) {
				wp_send_json_error( 'invalid cursor', 403 );
			}

			wp_send_json( $this->getData( $this->maxCount(), $cursor ) );
		}

		// Clear Cache and Remove Authorization in the block settings. Administrators only.
		public function ajaxClear() {
			if ( ! wp_verify_nonce( $this->getParam( 'nonce' ), 'b_tiktok_feed_fetch' ) || ! current_user_can( 'manage_options' ) ) {
				wp_send_json_error( 'invalid access', 403 );
			}

			$this->clearCache();

			if ( 'unauthorized' === $this->getParam( 'action_type' ) ) {
				delete_transient( self::AUTH_DATA );
				delete_transient( self::ACCESS_TOKEN );
				delete_transient( self::REFRESH_FAIL );
			}

			wp_send_json_success();
		}

		private function clearCache() {
			for ( $count = 1; $count <= self::MAX_COUNT; $count++ ) {
				delete_transient( self::VIDEOS . $count );
			}
			delete_transient( self::USER_INFO );
			delete_transient( self::REFRESH_FAIL );
			delete_transient( self::FETCH_FAIL . 'videos' );
			delete_transient( self::FETCH_FAIL . 'page' );
			delete_transient( self::FETCH_FAIL . 'user' );
			// Load More pages have this in their key, so the old ones are no longer read and soon expire.
			set_transient( self::CLEARED, wp_generate_password( 12, false ), HOUR_IN_SECONDS );
		}

		private function cursorKey( $cursor ) {
			return wp_hash( 'b_tiktok_feed_cursor|' . $cursor, 'nonce' );
		}

		// Asks TikTok and returns the decoded answer. After a failure, waits before asking for the same thing again.
		private function fetch( $name, $url, $args ) {
			if ( get_transient( self::FETCH_FAIL . $name ) ) {
				return [];
			}

			$response = wp_remote_request( $url, $this->request( $args ) );
			$data     = json_decode( wp_remote_retrieve_body( $response ), true );

			// The access token is no longer valid: drop it, so that the next request refreshes it.
			if ( 401 === (int) wp_remote_retrieve_response_code( $response ) ) {
				delete_transient( self::ACCESS_TOKEN );
				$data = [];
			}

			return is_array( $data ) ? $data : [];
		}

		private function getData( $max_count, $cursor = '' ) {
			$empty = [ 'videos' => [], 'user_info' => [] ];

			$access_token = $this->getAccessToken();
			if ( ! $access_token ) {
				return $empty;
			}

			$headers = [
				'Content-Type'  => 'application/json',
				'Authorization' => 'Bearer ' . $access_token,
			];

			// Stored values are sanitized on the way out too, as an older version may have stored them.
			$videos_key = $cursor ? self::PAGE . md5( $max_count . '|' . $cursor . '|' . get_transient( self::CLEARED ) ) : self::VIDEOS . $max_count;
			$name       = $cursor ? 'page' : 'videos';
			$videos     = $this->sanitizeVideos( [ 'data' => get_transient( $videos_key ) ] );
			if ( ! $videos ) {
				$body = [ 'max_count' => $max_count ];
				if ( $cursor ) {
					$body['cursor'] = (int) $cursor;
				}

				$videos = $this->sanitizeVideos( $this->fetch( $name, self::VIDEO_LIST_ENDPOINT . self::VIDEO_LIST_FIELDS, [
					'method'  => 'POST',
					'headers' => $headers,
					'body'    => wp_json_encode( $body ),
				] ) );
				if ( $videos ) {
					set_transient( $videos_key, $videos, $cursor ? self::PAGE_CACHE : self::VIDEO_CACHE );
				} elseif ( ! get_transient( self::FETCH_FAIL . $name ) ) {
					set_transient( self::FETCH_FAIL . $name, 1, self::FAIL_CACHE );
				}
			}
			if ( ! empty( $videos['cursor'] ) ) {
				$videos['cursor_key'] = $this->cursorKey( $videos['cursor'] );
			}

			$user_info = $this->sanitizeUserInfo( [ 'data' => get_transient( self::USER_INFO ) ] );
			if ( ! $user_info ) {
				$user_info = $this->sanitizeUserInfo( $this->fetch( 'user', self::USER_INFO_ENDPOINT . self::USER_INFO_FIELDS, [
					'headers' => $headers,
				] ) );
				if ( $user_info ) {
					set_transient( self::USER_INFO, $user_info, self::USER_INFO_CACHE );
				} elseif ( ! get_transient( self::FETCH_FAIL . 'user' ) ) {
					set_transient( self::FETCH_FAIL . 'user', 1, self::FAIL_CACHE );
				}
			}

			return compact( 'videos', 'user_info' );
		}

		// The video list from TikTok's response: only the fields the plugin asks for, each sanitized for its type.
		private function sanitizeVideos( $response ) {
			if ( empty( $response['data']['videos'] ) || ! is_array( $response['data']['videos'] ) ) {
				return [];
			}

			$videos = [];
			foreach ( $response['data']['videos'] as $video ) {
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
			if ( ! $videos ) {
				return [];
			}

			$paging = $this->sanitizeFields( $response['data'], [
				'cursor'   => 'int',
				'has_more' => 'bool',
			] );

			return array_merge( [ 'videos' => $videos ], $paging );
		}

		// The profile from TikTok's response, sanitized in the same way.
		private function sanitizeUserInfo( $response ) {
			$user = $this->sanitizeFields( $response['data']['user'] ?? [], [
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

		// The connected account's tokens, sanitized in the same way.
		private function sanitizeAuth( $data ) {
			return $this->sanitizeFields( $data, [
				'access_token'  => 'token',
				'refresh_token' => 'token',
				'open_id'       => 'text',
				'scope'         => 'text',
				'token_type'    => 'text',
			] );
		}

		// How long the refresh token lasts: what TikTok says, up to a year.
		private function expiry( $data ) {
			$seconds = isset( $data['refresh_expires_in'] ) && is_scalar( $data['refresh_expires_in'] ) ? absint( $data['refresh_expires_in'] ) : 0;
			return $seconds ? min( $seconds, YEAR_IN_SECONDS ) : YEAR_IN_SECONDS;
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
						$clean[ $key ] = esc_url_raw( (string) $value, [ 'https' ] );
						break;
					case 'digits':
						$clean[ $key ] = preg_replace( '/\D/', '', (string) $value );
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

		// The access token lasts a day. When it has run out, bPlugins' TikTok app swaps the refresh token for a new one.
		private function getAccessToken() {
			$access_token = get_transient( self::ACCESS_TOKEN );
			if ( $access_token ) {
				return $access_token;
			}

			$auth = get_transient( self::AUTH_DATA );
			if ( empty( $auth['refresh_token'] ) || get_transient( self::REFRESH_FAIL ) ) {
				return false;
			}

			$response = wp_remote_post( self::REFRESH_ENDPOINT, $this->request( [
				'timeout' => 20,
				'body'    => [ 'refresh_token' => $auth['refresh_token'] ],
			] ) );
			$response = json_decode( wp_remote_retrieve_body( $response ), true );

			$tokens   = $this->sanitizeAuth( $response );

			// After a failed refresh, wait an hour before asking again.
			if ( empty( $tokens['access_token'] ) ) {
				set_transient( self::REFRESH_FAIL, 1, HOUR_IN_SECONDS );
				return false;
			}

			$access_token = $tokens['access_token'];
			set_transient( self::ACCESS_TOKEN, $access_token, 20 * HOUR_IN_SECONDS );

			if ( ! empty( $tokens['refresh_token'] ) ) {
				// The record may come from an older version, so all of it is sanitized again.
				$auth                  = $this->sanitizeAuth( $auth );
				$auth['refresh_token'] = $tokens['refresh_token'];
				set_transient( self::AUTH_DATA, $auth, $this->expiry( $response ) );
			}

			return $access_token;
		}

		// After "Add TikTok Account", TikTok and bPlugins' TikTok app send the administrator back to the editor with the tokens.
		public function saveAuthorization() {
			if ( ! isset( $_GET['nonce'], $_GET['data'] ) || ! current_user_can( 'manage_options' ) ) {
				return;
			}
			if ( ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_GET['nonce'] ) ), 'b_tiktok_feed_auth' ) ) {
				return;
			}

			// phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- JSON; sanitizeAuth() sanitizes each field.
			$data = is_string( $_GET['data'] ) ? json_decode( wp_unslash( $_GET['data'] ), true ) : null;
			if ( isset( $data['data'] ) ) {
				$data = $data['data'];
			}

			$auth = $this->sanitizeAuth( $data );
			if ( empty( $auth['access_token'] ) || empty( $auth['refresh_token'] ) ) {
				return;
			}

			set_transient( self::AUTH_DATA, $auth, $this->expiry( $data ) );
			set_transient( self::ACCESS_TOKEN, $auth['access_token'], 20 * HOUR_IN_SECONDS );
			delete_transient( self::REFRESH_FAIL );
			$this->clearCache();

			// Take the tokens out of the address bar and the browser history.
			wp_safe_redirect( remove_query_arg( [ 'data', 'nonce', 'state' ] ) );
			exit;
		}
	}
}
