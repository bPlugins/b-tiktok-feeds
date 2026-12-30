import { useEffect, useState } from 'react';
import { __ } from '@wordpress/i18n';

import { desktopIcon, tabletIcon, mobileIcon } from '../../../bpl-tools/utils/icons';
import '../../../bpl-tools/Components/Deprecated/BDevice/BDevice.scss';

// The device button of bpl-tools, with titles that can be translated.
const DeviceSwitch = ({ device = 'desktop', onChange }) => {
	const [isOpen, setIsOpen] = useState(false);

	useEffect(() => {
		const close = () => setIsOpen(false);
		window.addEventListener('click', close);
		return () => window.removeEventListener('click', close);
	}, []);

	const devices = [
		{ value: 'desktop', title: __('Desktop', 'b-tiktok-feed'), icon: desktopIcon },
		{ value: 'tablet', title: __('Tablet', 'b-tiktok-feed'), icon: tabletIcon },
		{ value: 'mobile', title: __('Mobile', 'b-tiktok-feed'), icon: mobileIcon }
	];
	const current = devices.find(({ value }) => value === device) || devices[0];

	return <div className='bDevice'>
		{isOpen ? <div className='bDevicePopup'>
			{devices.map(({ value, title, icon }) => <button key={value} type='button' className='iconButton' title={title} onClick={() => onChange(value)}>{icon}</button>)}
		</div> : <button type='button' className='iconButton' title={current.title} onClick={e => { e.stopPropagation(); setIsOpen(true); }}>
			{current.icon}
		</button>}
	</div>;
};
export default DeviceSwitch;
