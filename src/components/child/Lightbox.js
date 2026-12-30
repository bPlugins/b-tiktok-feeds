import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { __ } from '@wordpress/i18n';
import { decodeEntities } from '../../Const/decode';

// The video player in a dialog. The TikTok player loads only when a visitor opens a video.
const Lightbox = ({ videos, index, doc, onClose, onChange }) => {
	const closeRef = useRef(null);
	const boxRef = useRef(null);
	const handlers = useRef({ onClose, onChange });
	handlers.current = { onClose, onChange };

	useEffect(() => {
		const win = doc.defaultView;
		const onKey = e => {
			if ('Escape' === e.key) {
				handlers.current.onClose();
			} else if ('ArrowRight' === e.key) {
				handlers.current.onChange(1);
			} else if ('ArrowLeft' === e.key) {
				handlers.current.onChange(-1);
			}
		};
		const overflow = doc.body.style.overflow;
		const opener = doc.activeElement;

		win.addEventListener('keydown', onKey);
		doc.body.style.overflow = 'hidden';
		closeRef.current?.focus();

		return () => {
			win.removeEventListener('keydown', onKey);
			doc.body.style.overflow = overflow;
			opener?.focus?.({ preventScroll: true });
		};
	}, [doc]);

	// Tab stays in the dialog: the first and the last element pass the focus on to the other end.
	const focusLast = () => [...boxRef.current.querySelectorAll('button')].pop()?.focus();

	const video = videos[index];
	if (!video) {
		return null;
	}

	return createPortal(<div className='ttpLightbox' ref={boxRef} role='dialog' aria-modal='true' aria-label={__('TikTok video', 'b-tiktok-feed')} onClick={e => e.target === e.currentTarget && onClose()}>
		<span tabIndex={0} onFocus={focusLast} />
		<button type='button' className='ttpLightboxClose' ref={closeRef} onClick={onClose} aria-label={__('Close', 'b-tiktok-feed')}>&times;</button>

		{videos.length > 1 && <button type='button' className='ttpLightboxNav btiktokPrev' onClick={() => onChange(-1)} aria-label={__('Previous video', 'b-tiktok-feed')}>&#8249;</button>}

		<div className='ttpLightboxContent'>
			<iframe key={video.id} title={decodeEntities(video.title) || __('TikTok video', 'b-tiktok-feed')} src={`https://www.tiktok.com/embed/v2/${String(video.id).replace(/\D/g, '')}?lang=en-US&embedFrom=oembed`} allow='encrypted-media; fullscreen' allowFullScreen />
		</div>

		{videos.length > 1 && <button type='button' className='ttpLightboxNav btiktokNext' onClick={() => onChange(1)} aria-label={__('Next video', 'b-tiktok-feed')}>&#8250;</button>}
		<span tabIndex={0} onFocus={() => closeRef.current?.focus()} />
	</div>, doc.body);
};
export default Lightbox;
