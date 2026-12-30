<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Only this block's own attributes reach the page, each checked against its type; values saved for removed options are left out.
$b_tiktok_feed_attributes = B_TikTok_Feed_Attributes::sanitize( $attributes, $block->block_type->attributes );
$b_tiktok_feed_id         = wp_unique_id( 'ttpTiktok-' );
B_TikTok_Feed::get_instance()->addScriptData();
?>
<div <?php echo wp_kses_data( get_block_wrapper_attributes() ); ?>
	id="<?php echo esc_attr( $b_tiktok_feed_id ); ?>"
	data-attributes="<?php echo esc_attr( wp_json_encode( $b_tiktok_feed_attributes ) ); ?>">
	<noscript><?php esc_html_e( 'Please turn on JavaScript to see the TikTok feed.', 'b-tiktok-feed' ); ?></noscript>
</div>
