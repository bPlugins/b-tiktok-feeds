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

		const USER_INFO_FIELDS  = 'avatar_url,display_name,bio_description,profile_deep_link,is_verified,follower_count,following_count,likes_count,video_count';
		const VIDEO_LIST_FIELDS = 'cover_image_url,create_time,share_url,video_description,duration,height,width,id,title,embed_link,like_count,comment_count,share_count,view_count';

		const AUTH_DATA    = 'ttp_tiktok_authorized_data';
		const ACCESS_TOKEN = 'ttp_tiktok_access_token';
		const USER_INFO    = 'ttp_tiktok_user_info';
		const VIDEOS       = 'ttp_tiktok_videos_';
		const REFRESH_FAIL = 'ttp_tiktok_refresh_failed';

		const MAX_COUNT       = 20;
		const VIDEO_CACHE     = HOUR_IN_SECONDS;
		const USER_INFO_CACHE = 5 * HOUR_IN_SECONDS;

		public function __construct() {
			add_action( 'admin_init', [ $this, 'saveAuthorization' ] );
			add_action( 'wp_ajax_b_tiktok_feed_videos', [ $this, 'ajaxVideos' ] );
			add_action( 'wp_ajax_nopriv_b_tiktok_feed_videos', [ $this, 'ajaxVideos' ] );
			add_action( 'wp_ajax_b_tiktok_feed_clear', [ $this, 'ajaxClear' ] );
		}

		// A plain User-Agent, so the site's address is not sent with the request.
		private function request( $args ) {
			return array_merge( [ 'timeout' => 20, 'user-agent' => 'FeedsForTikTok/' . B_TIKTOK_FEED_VERSION ], $args );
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

			$cursor = preg_replace( '/\D/', '', $this->getParam( 'cursor' ) );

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

			$videos = $cursor ? false : get_transient( self::VIDEOS . $max_count );
			if ( false === $videos ) {
				$body = [ 'max_count' => $max_count ];
				if ( $cursor ) {
					$body['cursor'] = (int) $cursor;
				}

				$response = wp_remote_post( self::VIDEO_LIST_ENDPOINT . self::VIDEO_LIST_FIELDS, $this->request( [
					'headers' => $headers,
					'body'    => wp_json_encode( $body ),
				] ) );
				$response = json_decode( wp_remote_retrieve_body( $response ), true );

				$videos = [];
				if ( ! empty( $response['data']['videos'] ) ) {
					$videos = $response['data'];
					if ( ! $cursor ) {
						set_transient( self::VIDEOS . $max_count, $videos, self::VIDEO_CACHE );
					}
				}
			}

			$user_info = get_transient( self::USER_INFO );
			if ( false === $user_info ) {
				$response = wp_remote_get( self::USER_INFO_ENDPOINT . self::USER_INFO_FIELDS, $this->request( [
					'headers' => $headers,
				] ) );
				$response = json_decode( wp_remote_retrieve_body( $response ), true );

				$user_info = [];
				if ( ! empty( $response['data'] ) ) {
					$user_info = $response['data'];
					set_transient( self::USER_INFO, $user_info, self::USER_INFO_CACHE );
				}
			}

			return compact( 'videos', 'user_info' );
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
				'body' => [ 'refresh_token' => $auth['refresh_token'] ],
			] ) );
			$response = json_decode( wp_remote_retrieve_body( $response ), true );

			// After a failed refresh, wait an hour before asking again.
			if ( empty( $response['access_token'] ) || ! is_string( $response['access_token'] ) ) {
				set_transient( self::REFRESH_FAIL, 1, HOUR_IN_SECONDS );
				return false;
			}

			$access_token = sanitize_text_field( $response['access_token'] );
			set_transient( self::ACCESS_TOKEN, $access_token, 20 * HOUR_IN_SECONDS );

			if ( ! empty( $response['refresh_token'] ) && is_string( $response['refresh_token'] ) ) {
				$auth['refresh_token'] = sanitize_text_field( $response['refresh_token'] );
				$expires               = ! empty( $response['refresh_expires_in'] ) ? absint( $response['refresh_expires_in'] ) : 365 * DAY_IN_SECONDS;
				set_transient( self::AUTH_DATA, $auth, $expires );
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

			// phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- JSON; each field is sanitized below.
			$data = json_decode( wp_unslash( $_GET['data'] ), true );
			if ( isset( $data['data'] ) ) {
				$data = $data['data'];
			}
			if ( ! is_array( $data ) || empty( $data['access_token'] ) || empty( $data['refresh_token'] ) ) {
				return;
			}

			$auth = [];
			foreach ( [ 'access_token', 'refresh_token', 'open_id', 'scope', 'token_type' ] as $key ) {
				if ( isset( $data[ $key ] ) && is_scalar( $data[ $key ] ) ) {
					$auth[ $key ] = sanitize_text_field( (string) $data[ $key ] );
				}
			}
			$expires = ! empty( $data['refresh_expires_in'] ) ? absint( $data['refresh_expires_in'] ) : 365 * DAY_IN_SECONDS;

			set_transient( self::AUTH_DATA, $auth, $expires );
			set_transient( self::ACCESS_TOKEN, $auth['access_token'], 20 * HOUR_IN_SECONDS );
			delete_transient( self::REFRESH_FAIL );
			$this->clearCache();

			// Take the tokens out of the address bar and the browser history.
			wp_safe_redirect( remove_query_arg( [ 'data', 'nonce', 'state' ] ) );
			exit;
		}
	}
}
