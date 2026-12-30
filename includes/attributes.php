<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// The block's script puts these values in a <style> element, so each one is checked against its type first.
class B_TikTok_Feed_Attributes {

	const COLORS        = [ 'profilebgColor', 'globalPColor', 'displayNameColor', 'countNumColor', 'TextColor', 'bioColor' ];
	const COLOR_SETS    = [ 'sharebtnColors', 'sharebtnHoverColors', 'layoutColors', 'loadMoreBtnColors', 'loadMoreBtnHoverColors' ];
	const BOXES         = [ 'profilePadding', 'btnPadding', 'viewLoadBtnPadding' ];
	const LENGTHS       = [ 'columnGap', 'rowGap' ];
	const TOGGLES       = [ 'isProfile', 'isProfileImg', 'isDisplayName', 'isShareBtn', 'isFollowing', 'isFollowers', 'isTotalLike', 'isBio', 'authorized' ];
	const DEVICES       = [ 'desktop', 'tablet', 'mobile' ];
	const ALIGNMENTS    = [ 'flex-start', 'center', 'flex-end' ];
	const BLOCK_ALIGNS  = [ '', 'wide', 'full' ];

	public static function color( $value ) {
		$value = is_string( $value ) ? trim( $value ) : '';

		// Also what a theme's palette may hold: var(), color-mix() and the newer colour functions, with plain values only.
		$numbers = '(?:[0-9.%\s,\/+-]|deg|grad|rad|turn|none)+';
		$plain   = '#[0-9a-f]{3,8}|[a-z]{3,20}|(?:rgba?|hsla?|hwb|(?:ok)?lab|(?:ok)?lch)\(' . $numbers . '\)';
		$single  = '(?:' . $plain . '|var\(\s*--[a-z0-9_-]+\s*(?:,\s*(?:' . $plain . ')\s*)?\))';
		$part    = $single . '(?:\s+[0-9.]+%)?\s*';
		$mix     = 'color-mix\(\s*in\s+[a-z0-9-]{3,20}(?:\s+(?:shorter|longer|increasing|decreasing)\s+hue)?\s*,\s*' . $part . ',\s*' . $part . '\)';

		if ( '' === $value || ( strlen( $value ) <= 200 && preg_match( '/^(?:' . $single . '|' . $mix . ')$/iD', $value ) ) ) {
			return $value;
		}
		return null;
	}

	// A CSS gradient made only of colours, angles and stops: no url(), quotes, semicolons or braces.
	public static function gradient( $value ) {
		$value = is_string( $value ) ? trim( $value ) : '';

		if ( strlen( $value ) <= 500
			&& preg_match( '/^(repeating-)?(linear|radial|conic)-gradient\([a-z0-9#%.,()\s\/_-]+\)$/i', $value )
			&& ! preg_match( '/url|expression|image|attr/i', $value )
			&& self::isBalanced( $value ) ) {
			return $value;
		}
		return null;
	}

	// Every bracket is closed, and none before it is opened.
	private static function isBalanced( $value ) {
		$open = 0;
		foreach ( str_split( $value ) as $char ) {
			$open += '(' === $char ? 1 : ( ')' === $char ? -1 : 0 );
			if ( $open < 0 ) {
				return false;
			}
		}
		return 0 === $open;
	}

	public static function length( $value ) {
		$value = is_scalar( $value ) ? trim( (string) $value ) : '';
		return preg_match( '/^-?\d*\.?\d+(px|%|em|rem|vw|vh)?$/', $value ) ? $value : null;
	}

	private static function number( $value, $min, $max ) {
		return is_numeric( $value ) ? max( $min, min( $max, (int) $value ) ) : null;
	}

	// Returns the attributes with every value of the wrong type replaced by its default.
	public static function sanitize( $attributes, $schema ) {
		$defaults = [];
		foreach ( $schema as $name => $definition ) {
			$defaults[ $name ] = isset( $definition['default'] ) ? $definition['default'] : null;
		}

		$clean = [];

		$clean['cId'] = isset( $attributes['cId'] ) ? substr( preg_replace( '/[^A-Za-z0-9-]/', '', (string) $attributes['cId'] ), 0, 36 ) : '';

		$align          = isset( $attributes['align'] ) ? $attributes['align'] : '';
		$clean['align'] = in_array( $align, self::BLOCK_ALIGNS, true ) ? $align : '';

		$alignment                 = isset( $attributes['profileAlignment'] ) ? $attributes['profileAlignment'] : '';
		$clean['profileAlignment'] = in_array( $alignment, self::ALIGNMENTS, true ) ? $alignment : $defaults['profileAlignment'];

		foreach ( self::TOGGLES as $name ) {
			$clean[ $name ] = isset( $attributes[ $name ] ) ? (bool) $attributes[ $name ] : (bool) $defaults[ $name ];
		}

		foreach ( self::COLORS as $name ) {
			$value          = isset( $attributes[ $name ] ) ? self::color( $attributes[ $name ] ) : null;
			$clean[ $name ] = null === $value ? $defaults[ $name ] : $value;
		}

		foreach ( self::LENGTHS as $name ) {
			$value          = isset( $attributes[ $name ] ) ? self::length( $attributes[ $name ] ) : null;
			$clean[ $name ] = null === $value ? $defaults[ $name ] : $value;
		}

		foreach ( self::COLOR_SETS as $name ) {
			$set   = isset( $attributes[ $name ] ) && is_array( $attributes[ $name ] ) ? $attributes[ $name ] : [];
			$value = (array) $defaults[ $name ];
			foreach ( [ 'color', 'bg' ] as $key ) {
				$color = isset( $set[ $key ] ) ? self::color( $set[ $key ] ) : null;
				if ( null !== $color ) {
					$value[ $key ] = $color;
				}
			}
			// Gradient background: kept only when valid. Without a value, the block's default gradient is used.
			unset( $value['bgType'], $value['gradient'] );
			if ( isset( $set['bgType'] ) && 'gradient' === $set['bgType'] ) {
				$gradient = isset( $set['gradient'] ) && '' !== $set['gradient'] ? self::gradient( $set['gradient'] ) : '';
				if ( null !== $gradient ) {
					$value['bgType'] = 'gradient';
					if ( '' !== $gradient ) {
						$value['gradient'] = $gradient;
					}
				}
			}
			$clean[ $name ] = $value;
		}

		foreach ( self::BOXES as $name ) {
			$box   = isset( $attributes[ $name ] ) && is_array( $attributes[ $name ] ) ? $attributes[ $name ] : [];
			$value = (array) $defaults[ $name ];
			foreach ( [ 'top', 'right', 'bottom', 'left' ] as $side ) {
				$length = isset( $box[ $side ] ) ? self::length( $box[ $side ] ) : null;
				if ( null !== $length ) {
					$value[ $side ] = $length;
				}
			}
			$clean[ $name ] = $value;
		}

		foreach ( [ 'columns' => [ 1, 12 ], 'videosLists' => [ 1, 20 ] ] as $name => $range ) {
			$set   = isset( $attributes[ $name ] ) && is_array( $attributes[ $name ] ) ? $attributes[ $name ] : [];
			$value = (array) $defaults[ $name ];
			foreach ( self::DEVICES as $device ) {
				$number = isset( $set[ $device ] ) ? self::number( $set[ $device ], $range[0], $range[1] ) : null;
				if ( null !== $number ) {
					$value[ $device ] = $number;
				}
			}
			$clean[ $name ] = $value;
		}

		$size                 = isset( $attributes['overlyIcon']['size'] ) ? self::number( $attributes['overlyIcon']['size'], 1, 100 ) : null;
		$clean['overlyIcon'] = [ 'size' => null === $size ? $defaults['overlyIcon']['size'] : $size ];

		return $clean;
	}
}
