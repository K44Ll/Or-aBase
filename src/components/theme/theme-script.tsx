const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('orcabase:theme');if(!t){var m=document.cookie.match(/(?:^|; )ob_theme=([^;]*)/);t=m?decodeURIComponent(m[1]):null}if(t){document.documentElement.setAttribute('data-theme',t)}}catch(e){}})();`;

export function ThemeScript() {
  return (
    <script
      // Runs before paint to avoid a flash of the wrong theme.
      dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }}
    />
  );
}
