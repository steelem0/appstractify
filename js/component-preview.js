(() => {
  const application = JSON.parse(
    document.getElementById('preview-application').textContent,
  );
  const announce = (message) =>
    document.dispatchEvent(
      new CustomEvent('appstractify:announce', { detail: message }),
    );
  function field(definition, path) {
    return path.split('.').reduce((value, key) => value?.[key], definition);
  }
  function selected(value, language) {
    return typeof value === 'string' ? value : (value?.[language] ?? '');
  }

  // These complete EN/FR examples illustrate a contract; this is not the Appstractify engine.
  for (const preview of document.querySelectorAll('[data-localized-preview]')) {
    const code = document.getElementById(preview.dataset.definition);
    const definition = JSON.parse(code.textContent);
    const buttons = [...preview.querySelectorAll('[data-preview-language]')];
    function render(language) {
      for (const button of buttons)
        button.setAttribute(
          'aria-pressed',
          String(button.dataset.previewLanguage === language),
        );
      for (const content of preview.querySelectorAll('[data-preview-content]'))
        content.lang = language;
      for (const text of preview.querySelectorAll('[data-preview-field]'))
        text.textContent = selected(
          field(definition, text.dataset.previewField),
          language,
        );
      for (const title of preview.querySelectorAll('[data-app-name]')) {
        title.textContent = selected(application.name, language);
        title.lang = language;
      }
      for (const image of preview.querySelectorAll('[data-preview-image]')) {
        const source = selected(definition.src, language);
        if (/^images\/[a-zA-Z0-9_/-]+\.svg$/.test(source))
          image.setAttribute('src', './examples/content/' + source);
        image.alt = selected(definition.alt, language);
        image.lang = language;
      }
    }
    for (const button of buttons)
      button.addEventListener('click', () =>
        render(button.dataset.previewLanguage),
      );
    preview.querySelector('[data-preview-language-controls]').hidden = false;
    render('en');
  }

  const appMenuButton = document.querySelector('[data-app-menu-toggle]');
  const appMenu = document.querySelector('#illustrative-app-menu');
  if (appMenuButton && appMenu) {
    function close(restore = false) {
      appMenu.hidden = true;
      appMenuButton.setAttribute('aria-expanded', 'false');
      appMenuButton.setAttribute('aria-label', 'Open illustrative app menu');
      if (restore) appMenuButton.focus();
    }
    appMenuButton.disabled = false;
    appMenuButton.addEventListener('click', () => {
      const open = appMenu.hidden;
      if (!open) {
        close(true);
        return;
      }
      appMenu.hidden = false;
      appMenuButton.setAttribute('aria-expanded', 'true');
      appMenuButton.setAttribute('aria-label', 'Close illustrative app menu');
      appMenu.querySelector('a')?.focus();
    });
    appMenu.addEventListener('click', (event) => {
      const link = event.target.closest('a');
      if (link) {
        close();
        document
          .getElementById(link.hash.slice(1))
          ?.focus({ preventScroll: true });
      }
    });
    document.addEventListener('keydown', (event) => {
      if (
        !event.defaultPrevented &&
        event.key === 'Escape' &&
        !appMenu.hidden
      ) {
        event.preventDefault();
        close(true);
      }
    });
    document.addEventListener('click', (event) => {
      if (
        !appMenu.hidden &&
        !appMenu.contains(event.target) &&
        !appMenuButton.contains(event.target)
      )
        close();
    });
  }
  for (const button of document.querySelectorAll(
    '[data-illustrative-action]',
  )) {
    button.disabled = false;
    button.addEventListener('click', () => {
      const message =
        'Illustration only: Appstractify would navigate to /resources in your application.';
      const feedback = button
        .closest('[data-component-panel]')
        ?.querySelector('[data-preview-feedback]');
      if (feedback) feedback.textContent = message;
      announce(message);
    });
  }
})();
