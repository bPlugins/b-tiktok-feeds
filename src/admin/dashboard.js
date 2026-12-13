import { createRoot } from '@wordpress/element';

import './dashboard.scss';
import App from './Components/App';
import { dashboardInfo } from './utils/data';

document.addEventListener('DOMContentLoaded', () => {
    const el = document.getElementById('bTikTokFeedDashboard');
    if (!el) {
        return;
    }

    let info = {};
    try {
        info = JSON.parse(el.dataset.info || '{}');
    } catch (e) {
        info = {};
    }

    createRoot(el).render(<App {...dashboardInfo(info)} />);
    el.removeAttribute('data-info');
});
