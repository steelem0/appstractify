(() => {
  const key = 'appstractify-appearance';
  const system = window.matchMedia('(prefers-color-scheme: light)');
  let preference = 'system';
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'dark' || saved === 'light') preference = saved;
  } catch {
    /* A blocked preference store does not prevent switching. */
  }
  function apply() {
    document.documentElement.dataset.theme =
      preference === 'system'
        ? system.matches
          ? 'light'
          : 'dark'
        : preference;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute(
        'content',
        document.documentElement.dataset.theme === 'dark'
          ? '#0d1017'
          : '#faf9fd',
      );
    document.dispatchEvent(new Event('appstractify:appearance-changed'));
  }
  document.addEventListener('appstractify:toggle-appearance', () => {
    preference =
      document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(key, preference);
    } catch {
      /* Keep the preference for this visit. */
    }
    apply();
  });
  system.addEventListener('change', () => {
    if (preference === 'system') apply();
  });
  apply();
})();
