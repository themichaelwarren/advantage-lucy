import { useEffect, useState } from 'react';
import { getSiteSettings } from '../services/sheetsService';
import { logoById, type Logo } from '../utils/logos';

/**
 * The logo the band picked (admin → サイト設定). Remembered on this device,
 * so the next visit starts with it instead of flashing the default.
 */
export function useSiteLogo(): Logo {
  const [logoId, setLogoId] = useState<string | null>(() => { try { return localStorage.getItem('site-logo'); } catch { return null; } });
  useEffect(() => {
    let live = true;
    getSiteSettings().then(st => {
      const id = logoById(st.logo).id;
      if (live) setLogoId(id);
      try { localStorage.setItem('site-logo', id); } catch { /* private mode */ }
    });
    return () => { live = false; };
  }, []);
  return logoById(logoId);
}
