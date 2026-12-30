import { useState, useEffect, useRef } from '@wordpress/element';
import { useBlockProps } from '@wordpress/block-editor';

import Settings from './Settings';
import Style from './Style';
import Feeds from './Feeds';
import { tabController } from './Const/functions';
import { cssId } from './Const/sanitize';

const Edit = props => {
	const { className, attributes, setAttributes, clientId, isSelected } = props;

	useEffect(() => { clientId && '' === attributes.cId && setAttributes({ cId: clientId.substring(0, 8) }); }, [clientId]);

	useEffect(() => tabController(), [isSelected]);

	useEffect(() => {
		setAttributes({ authorized: !!bTikTokFeedData.tiktokAuthorized });
	}, []);

	const [refreshKey, setRefreshKey] = useState(0);

	// Not the saved cId: a duplicated block has the same one.
	const id = `ttpTiktok-${cssId(clientId)}`;

	return <div {...useBlockProps()}>
		<Settings attributes={attributes} setAttributes={setAttributes} onRefresh={() => setRefreshKey(key => key + 1)} />

		<div className={className} id={id}>
			<Style attributes={attributes} id={id} />

			<Feeds attributes={attributes} isBackend={true} refreshKey={refreshKey} react={{ useState, useEffect, useRef }} />
		</div>
	</div>;
};
export default Edit;
