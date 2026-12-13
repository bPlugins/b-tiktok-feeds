import { __ } from '@wordpress/i18n';

import { proFeatures } from '../utils/data';

// Lists what the separate Pro plugin adds. Plain links only: nothing is loaded until one is clicked.
const Pro = ({ pages }) => {
    return <div className='bPlDashboardContainer ttpDashboardPro'>
        <h2>{__('Feeds for TikTok Pro', 'b-tiktok-feed')}</h2>
        <p>{__('Feeds for TikTok Pro is a separate plugin, part of the My Social Feeds bundle. Everything in this plugin stays free. Pro adds:', 'b-tiktok-feed')}</p>

        <ul>
            {proFeatures().map((feature, index) => <li key={index}>{feature}</li>)}
        </ul>

        <p>
            <a className='button button-primary' href={pages?.pricing} target='_blank' rel='noopener noreferrer'>{__('See Pro plans', 'b-tiktok-feed')}</a>
        </p>
    </div>;
};
export default Pro;
