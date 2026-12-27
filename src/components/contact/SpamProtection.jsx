import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import HCaptcha from '@hcaptcha/react-hcaptcha';
import ActionIcon from '../layout/ActionIcon';

const siteKey = import.meta.env.MODE === 'review' ? '' : import.meta.env.VITE_HCAPTCHA_SITE_KEY;

// Removing the whole frame also disposes the provider script, listeners and timers.
// Keep it mounted after verification so the provider can report expiry.
function Challenge({ language, verified, finish }) {
  const { t } = useTranslation();
  const dialog = useRef(null);
  const [frame, setFrame] = useState(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (verified) dialog.current.close();
    else {
      dialog.current.showModal();
      dialog.current.querySelector('button').focus();
    }
  }, [verified]);
  useEffect(() => {
    if (ready) return;
    const timeout = setTimeout(() => finish('unavailable'), 15000);
    return () => clearTimeout(timeout);
  }, [ready, finish]);

  useEffect(() => {
    if (!frame || verified) return;
    const escape = event => {
      if (event.key === 'Escape') finish('idle');
    };
    frame.body.ownerDocument.addEventListener('keydown', escape);
    return () => frame.body.ownerDocument.removeEventListener('keydown', escape);
  }, [frame, verified, finish]);

  return <dialog ref={dialog} className="contact-challenge" aria-label={t('contact.spam.title')}
    onCancel={event => { event.preventDefault(); finish('idle'); }}>
    {!ready && <p role="status">{t('contact.spam.loading')}</p>}
    <iframe src="/captcha-frame.html" title="hCaptcha" onLoad={event => {
      const doc = event.currentTarget.contentDocument;
      doc.documentElement.lang = language;
      setFrame({ body: doc.body, size: doc.body.clientWidth < 310 ? 'compact' : 'normal' });
    }} />
    {frame && createPortal(<HCaptcha sitekey={siteKey} theme="dark" languageOverride={language}
      size={frame.size} scriptLocation={frame.body}
      onReady={() => setReady(true)}
      onVerify={token => finish('verified', token)}
      onExpire={() => finish('expired')} onChalExpired={() => finish('expired')}
      onError={() => finish('unavailable')} />, frame.body)}
    <button className="v2-button" type="button" onClick={() => finish('idle')}>{t('contact.spam.withdraw')}</button>
  </dialog>;
}

export default function SpamProtection({ onToken, busy }) {
  const { t, i18n } = useTranslation();
  const label = key => t('contact.spam.' + key);
  const [{ status, callback }, setChallenge] = useState({ status: 'idle' });
  const current = useRef(null);
  const active = status === 'checking' || status === 'verified';

  function stop(next = 'idle') {
    current.current = null;
    onToken(null);
    setChallenge({ status: next });
  }

  function enable() {
    if (!siteKey) return stop('unavailable');
    const finish = (next, token) => {
      if (current.current !== finish) return;
      if (next !== 'verified' || !token) return stop(next === 'verified' ? 'unavailable' : next);
      onToken(token);
      setChallenge({ status: 'verified', callback: finish });
    };
    current.current = finish;
    setChallenge({ status: 'checking', callback: finish });
  }

  useEffect(() => {
    const leave = () => { current.current = null; onToken(null); setChallenge({ status: 'idle' }); };
    window.addEventListener('pagehide', leave);
    return () => {
      current.current = null;
      window.removeEventListener('pagehide', leave);
    };
  }, [onToken]);

  return <section className="contact-consent" aria-labelledby="spam-title">
    <h3 id="spam-title">{label('title')}</h3>
    <p>{label('notice')} <a href="/privacy#hcaptcha" target="_blank" rel="noopener noreferrer">{label('details')}</a></p>
    <div role="status">{['verified', 'expired', 'unavailable'].includes(status) && label(status)}</div>
    <div className="story-actions">
      <button type="button" className="v2-button" disabled={busy}
        onClick={active ? () => stop() : enable}>
        {label(active ? 'withdraw' : status === 'idle' ? 'enable' : 'retry')}
      </button>
      <a className="v2-button" href="mailto:contact@aliajib.com" onClick={() => stop()}>
        <ActionIcon name="email" />{label('email')}
      </a>
    </div>
    {active && <Challenge language={i18n.resolvedLanguage} verified={status === 'verified'} finish={callback} />}
  </section>;
}
