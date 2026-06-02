/** Prevents flash of wrong theme before React hydrates */
export function ThemeScript() {
  const script = `
    (function () {
      try {
        var raw = localStorage.getItem("agency-tetips-theme");
        if (!raw) {
          document.documentElement.classList.add("dark");
          return;
        }
        var data = JSON.parse(raw);
        var theme = data && data.state && data.state.theme ? data.state.theme : "dark";
        if (theme === "dark") document.documentElement.classList.add("dark");
        else document.documentElement.classList.remove("dark");
      } catch (e) {
        document.documentElement.classList.add("dark");
      }
    })();
  `;

  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
