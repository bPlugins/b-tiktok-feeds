import { __ } from '@wordpress/i18n';
import { playCount } from '../Const/icons';

// The drawing for the block inserter and the Style Book, which ask TikTok for nothing.
const Example = () => <div role='img' aria-label={__('A TikTok profile and a grid of videos', 'b-tiktok-feed')}>
	<div style={{ display: 'flex', alignItems: 'center', gap: '20px', padding: '20px', marginBottom: '15px', background: '#000' }}>
		<div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#25f4ee' }} />
		<div>
			<div style={{ width: '180px', height: '20px', marginBottom: '12px', background: '#fff' }} />
			<div style={{ width: '120px', height: '26px', borderRadius: '3px', background: '#ff3b5c' }} />
		</div>
	</div>
	<div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' }}>
		{['#fe2c55', '#4527a4', '#25a59f', '#25a59f', '#fe2c55', '#4527a4'].map((background, index) => <div key={index} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '170px', borderRadius: '3px', background }}>
			{playCount('#fff', 34)}
		</div>)}
	</div>
</div>;
export default Example;
