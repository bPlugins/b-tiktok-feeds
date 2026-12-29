import { decodeEntities } from '@wordpress/html-entities';

import Image from '../child/Image';
import PlayIcon from '../child/PlayIcon';
import TwoIcon from '../child/TwoIcon';

const Default = ({ videos, attributes, onOpen }) => {
    const { overlyIcon } = attributes;

    return videos?.map((feed, index) => {
        const { cover_image_url, title, comment_count, like_count, view_count } = feed || {};
        const open = e => onOpen(index, e.currentTarget.ownerDocument);

        return cover_image_url && <div key={index} className='ttpFeedMainArea'>
            <div className='ttpFeedItem' role='button' tabIndex={0} aria-label={decodeEntities(title) || ''} onClick={open} onKeyDown={e => ('Enter' === e.key || ' ' === e.key) && (e.preventDefault(), open(e))}>
                <div className='ttpFeedItemImg ttpSquare'>
                    <Image cover_image_url={cover_image_url} />
                </div>
                <div className='ttpFeedInfoArea'>
                    <div className='ttpFeedItemInfo'>
                        <TwoIcon overlyIcon={overlyIcon} comment_count={comment_count} like_count={like_count} />
                    </div>

                    <div className='ttpFeedPlayCount'>
                        <PlayIcon overlyIcon={overlyIcon} view_count={view_count} />
                    </div>
                </div>
            </div>
        </div>;
    });
};
export default Default;
