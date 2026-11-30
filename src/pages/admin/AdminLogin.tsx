import { useAuth } from '../../contexts/AuthContext';
import { useAdminT } from '../../i18n/admin';
import { useSiteLogo } from '../../hooks/useSiteLogo';

export default function AdminLogin() {
  const { login, isLoading, authError } = useAuth();
  const { s } = useAdminT();
  const logo = useSiteLogo();

  return (
    <div className="admin-shell lu-shell">
      <div className="lu-login">
        <img className="lu-login-art" src="/img/lucy-drum.png" alt="" width="220" height="220" />
        {/* The site's logo (the one picked in サイト設定), in the page's accent */}
        <span className="lu-login-logo" aria-hidden="true"><span style={{ ['--logo' as string]: `url(${logo.file})`, aspectRatio: String(logo.ratio) }} /></span>
        {/* Just the drum, the logo and the button; the title stays for screen readers */}
        <h1 className="lu-visually-hidden">{s.brand}: {s.signInTitle}</h1>
        {authError && <div className="lu-alert">{authError}</div>}
        <button className="lu-btn lu-btn-primary lu-btn-lg" onClick={login} disabled={isLoading}>
          {isLoading ? s.loading : s.signIn}
        </button>
      </div>
    </div>
  );
}
