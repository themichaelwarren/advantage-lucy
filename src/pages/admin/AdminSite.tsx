import { useEffect, useState, type CSSProperties } from 'react';
import { useAdminT } from '../../i18n/admin';
import { Section, errorText } from '../../components/admin/ui';
import Icon from '../../components/admin/Icon';
import { getAdminSiteSettings, saveSiteSetting } from '../../services/adminService';
import { forgetSiteSettings } from '../../services/sheetsService';
import { LOGOS, logoById } from '../../utils/logos';
import { ACCENTS } from '../../utils/palette';

/**
 * Site settings: things that change the whole public site. For now, which
 * header logo (src/utils/logos.ts). Picking one saves it straight away.
 */
export default function AdminSite() {
  const { s, locale } = useAdminT();
  const [current, setCurrent] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  // One accent per card, like the site picks one per page view
  const [accents] = useState(() => LOGOS.map((_, i) => ACCENTS[(i * 2 + Math.floor(Math.random() * ACCENTS.length)) % ACCENTS.length]));

  useEffect(() => {
    getAdminSiteSettings().then(st => setCurrent(logoById(st.logo).id)).catch(err => setError(errorText(err)));
  }, []);

  const pick = async (id: string) => {
    if (id === current || saving) return;
    setSaving(id); setError(''); setSaved(false);
    try {
      const st = await saveSiteSetting('logo', id);
      setCurrent(logoById(st.logo).id);
      forgetSiteSettings();
      try { localStorage.setItem('site-logo', id); } catch { /* private mode */ }
      setSaved(true);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(null);
    }
  };

  return (
    <>
      <div className="lu-page-head">
        <h1>{s.siteTitle}</h1>
      </div>
      <Section title={s.siteLogo}>
        <p className="lu-hint">{s.siteLogoHint}</p>
        <div className="lu-logo-picks" role="radiogroup" aria-label={s.siteLogo}>
          {LOGOS.map((l, i) => {
            const on = l.id === current;
            const mark = { ['--logo' as string]: `url(${l.file})`, aspectRatio: String(l.ratio), color: accents[i] } as CSSProperties;
            return (
              <button
                key={l.id}
                type="button"
                role="radio"
                aria-checked={on}
                className={`lu-logo-pick${on ? ' is-on' : ''}`}
                onClick={() => pick(l.id)}
                disabled={current === null || !!saving}
              >
                <span className="lu-logo-pick-light"><span className={`lu-logo-pick-ink${l.outline ? ' is-duo' : ''}`} style={{ color: accents[i] }}><span className="lu-logo-pick-mark" style={mark}>{l.outline && <span className="lu-logo-pick-outline" style={{ ['--logo-o' as string]: `url(${l.outline})`, background: '#1d1b16' } as CSSProperties} />}</span></span></span>
                <span className="lu-logo-pick-dark"><span className={`lu-logo-pick-ink${l.outline ? ' is-duo' : ''}`} style={{ color: accents[i] }}><span className="lu-logo-pick-mark" style={mark}>{l.outline && <span className="lu-logo-pick-outline" style={{ ['--logo-o' as string]: `url(${l.outline})`, background: '#f5f2ec' } as CSSProperties} />}</span></span></span>
                <span className="lu-logo-pick-foot">
                  <strong>{l.name[locale]}</strong>
                  {on ? <span className="lu-tag is-link"><Icon name="check" /> {s.siteLogoInUse}</span>
                    : <span className="lu-logo-pick-use">{saving === l.id ? '…' : s.siteLogoUse}</span>}
                </span>
              </button>
            );
          })}
        </div>
        {saved && <p className="lu-hint lu-logo-saved" role="status"><Icon name="check" /> {s.siteLogoSaved}</p>}
        {error && <p className="lu-error" role="alert">{error}</p>}
        <p className="lu-hint">{s.siteLogoMore}</p>
      </Section>
    </>
  );
}
