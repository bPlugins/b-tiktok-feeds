import { useState, useEffect, useRef } from '@wordpress/element';
import { useBlockProps } from '@wordpress/block-editor';

import Settings from './Settings';
import Style from './Style';
import Feeds from './Feeds';
import Example from './components/Example';
import { useConnected } from './Const/connection';
import { tabController } from './Const/functions';
import { cssId } from './Const/sanitize';

const EditBlock = props => {
	const { className, attributes, setAttributes, clientId, isSelected } = props;

	useEffect(() => tabController(), [isSelected]);

	const connected = useConnected();
	const [refreshKey, setRefreshKey] = useState(0);

	// Not the saved cId: a duplicated block has the same one.
	const id = `ttpTiktok-${cssId(clientId)}`;

	return <div {...useBlockProps()}>
		<Settings attributes={attributes} setAttributes={setAttributes} connected={connected} onRefresh={() => setRefreshKey(key => key + 1)} />

		<div className={className} id={id}>
			<Style attributes={attributes} id={id} />

			<Feeds attributes={attributes} isBackend={true} connected={connected} refreshKey={refreshKey} react={{ useState, useEffect, useRef }} />
		</div>
	</div>;
};

const ExampleBlock = () => <div {...useBlockProps()}><Example /></div>;

// Only the "example" in block.json has this cId.
const Edit = props => ('example' === props.attributes.cId ? <ExampleBlock /> : <EditBlock {...props} />);
export default Edit;
