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
        {/* The site's logo (the one picked in サイト設定), in the page's accent */}
        <span className="lu-login-logo" aria-hidden="true"><span style={{ ['--logo' as string]: `url(${logo.file})`, aspectRatio: String(logo.ratio) }} /></span>
        {/* The logo, "管理画面" and the button (the band name is read out first) */}
        <h1 className="lu-login-title"><span className="lu-visually-hidden">advantage Lucy </span>{s.adminArea}</h1>
        {authError && <div className="lu-alert">{authError}</div>}
        <button className="lu-btn lu-btn-primary lu-btn-lg" onClick={login} disabled={isLoading}>
          {isLoading ? s.loading : s.signIn}
        </button>
      </div>
    </div>
  );
}
