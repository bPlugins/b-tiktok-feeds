<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Tools → Feeds for TikTok: the Welcome, Demos and Pro pages. They send no request of their own.
class B_TikTok_Feed_Admin_Menu {

	private $hook = '';

	public function __construct() {
		add_action( 'admin_menu', [ $this, 'adminMenu' ] );
		add_action( 'admin_enqueue_scripts', [ $this, 'adminEnqueueScripts' ] );
	}

	public function adminMenu() {
		$this->hook = add_submenu_page(
			'tools.php',
			__( 'Feeds for TikTok', 'b-tiktok-feed' ),
			__( 'Feeds for TikTok', 'b-tiktok-feed' ),
			'manage_options',
			'b-tiktok-feed',
			[ $this, 'helpPage' ]
		);
	}

	public function adminEnqueueScripts( $hook ) {
		if ( ! $this->hook || $hook !== $this->hook ) {
			return;
		}
		$asset = require B_TIKTOK_FEED_PATH . 'build/admin-dashboard.asset.php';
		// The greeting reads the name of the user from this script. Newer WordPress versions load it by themselves.
		$asset['dependencies'][] = 'wp-core-data';

		wp_enqueue_style( 'b-tiktok-feed-admin-dashboard', B_TIKTOK_FEED_URL . 'build/admin-dashboard.css', [], $asset['version'] );
		wp_enqueue_script( 'b-tiktok-feed-admin-dashboard', B_TIKTOK_FEED_URL . 'build/admin-dashboard.js', $asset['dependencies'], $asset['version'], true );
		wp_set_script_translations( 'b-tiktok-feed-admin-dashboard', 'b-tiktok-feed' );
	}

	public function helpPage() {
		?>
		<div
			id="bTikTokFeedDashboard"
			data-info="<?php echo esc_attr( wp_json_encode( [
				'version'  => B_TIKTOK_FEED_VERSION,
				'adminUrl' => admin_url(),
			] ) ); ?>"
		></div>
		<?php
	}
}
new B_TikTok_Feed_Admin_Menu();
