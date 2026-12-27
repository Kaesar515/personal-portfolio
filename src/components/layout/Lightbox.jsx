import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import ActionIcon from './ActionIcon';

// Lightbox Component
const Lightbox = ({ images, captions, currentIndex, onClose, onNext, onPrev }) => {
  const { t } = useTranslation();
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  // Keep the focus lifecycle stable while arrow navigation changes callback identities.
  const actions = useRef({ onClose, onNext, onPrev });
  useEffect(() => { actions.current = { onClose, onNext, onPrev }; });
  useEffect(() => {
    const previousFocus = document.activeElement;
    const background = document.querySelector('#root > div');
    const previousInert = background?.inert;
    // The viewer is rendered through a portal, outside the inert page content.
    if (background) background.inert = true;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') { event.preventDefault(); actions.current.onClose(); }
      if (event.key === 'ArrowRight') { event.preventDefault(); actions.current.onNext(); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); actions.current.onPrev(); }
      if (event.key === 'Tab') {
        const controls = [...dialogRef.current.querySelectorAll('button')];
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current.contains(document.activeElement))) {
          event.preventDefault(); first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (background) background.inert = previousInert;
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, []);

  return (
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={t('projectDetail.galleryLabel')} className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 backdrop-blur-3xl" onClick={onClose}>
      <button ref={closeRef} type="button" aria-label={t('projectDetail.closeGallery')} className="absolute z-10 top-4 right-4 text-white hover:text-[#00e1ff] transition-colors" onClick={onClose}>
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
      </button>
      <button type="button" aria-label={t('projects.prevImageAria')} className="absolute z-10 left-4 text-white hover:text-[#00e1ff] transition-colors" onClick={(e) => { e.stopPropagation(); onPrev(); }}>
        <ActionIcon name="previous" size={40} />
      </button>
      <div className="relative max-w-7xl max-h-[90vh] w-full px-4" onClick={(e) => e.stopPropagation()}>
        <img src={images[currentIndex]} alt={captions[currentIndex] || t('projectDetail.screenshotAlt', { number: currentIndex + 1 })} className="w-full h-full object-contain max-h-[90vh] rounded-lg shadow-2xl shadow-[#00e1ff]/20" />
      </div>
      <button type="button" aria-label={t('projects.nextImageAria')} className="absolute z-10 right-4 text-white hover:text-[#00e1ff] transition-colors" onClick={(e) => { e.stopPropagation(); onNext(); }}>
        <ActionIcon name="next" size={40} />
      </button>
    </div>
  );
};

export default Lightbox;
