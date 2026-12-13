import { registerBlockType } from '@wordpress/blocks';

import metadata from './block.json';
import Edit from './Edit';
import './editor.scss';
import { playCount } from './Const/icons';

registerBlockType(metadata, {
	icon: playCount('currentColor', 24),

	// Build in Functions
	edit: Edit,

	save: () => null
});