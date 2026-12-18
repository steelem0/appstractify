(() => {
  const status = document.querySelector('#site-status');
  let statusTimer;
  function announce(message) {
    if (!status) return;
    clearTimeout(statusTimer);
    status.textContent = '';
    requestAnimationFrame(() => {
      status.textContent = message;
      status.classList.add('status-toast');
      statusTimer = setTimeout(
        () => status.classList.remove('status-toast'),
        4500,
      );
    });
  }
  document.addEventListener('appstractify:announce', (event) =>
    announce(event.detail),
  );

  const themeButton = document.querySelector('#appearance-toggle');
  if (themeButton) {
    const update = () => {
      const dark = document.documentElement.dataset.theme === 'dark';
      themeButton.setAttribute(
        'aria-label',
        `Switch to ${dark ? 'light' : 'dark'} appearance`,
      );
      themeButton.setAttribute(
        'title',
        `Switch to ${dark ? 'light' : 'dark'} appearance`,
      );
      themeButton.querySelector('[data-sun]').hidden = !dark;
      themeButton.querySelector('[data-moon]').hidden = dark;
    };
    themeButton.addEventListener('click', () =>
      document.dispatchEvent(new Event('appstractify:toggle-appearance')),
    );
    document.addEventListener('appstractify:appearance-changed', update);
    update();
    themeButton.hidden = false;
  }

  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('#navigation-toggle');
  const navigation = document.querySelector('#primary-navigation');
  if (header && toggle && navigation) {
    const mobile = matchMedia('(max-width: 71.99rem)');
    function setOpen(open, restoreFocus = false) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute(
        'aria-label',
        open ? 'Close navigation' : 'Open navigation',
      );
      navigation.hidden = mobile.matches && !open;
      if (restoreFocus && mobile.matches) toggle.focus();
    }
    function layout() {
      const focusedInNavigation = navigation.contains(document.activeElement);
      const focusedOnToggle = document.activeElement === toggle;
      toggle.hidden = !mobile.matches;
      setOpen(false, mobile.matches && focusedInNavigation);
      if (!mobile.matches && focusedOnToggle)
        navigation.querySelector('a')?.focus();
    }
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      setOpen(open);
      if (open) navigation.querySelector('a')?.focus();
    });
    navigation.addEventListener('click', (event) => {
      const link = event.target.closest('a');
      if (!link) return;
      setOpen(false);
      if (link.hash && link.origin === location.origin)
        document
          .getElementById(link.hash.slice(1))
          ?.focus({ preventScroll: true });
    });
    document.addEventListener('keydown', (event) => {
      if (
        event.key === 'Escape' &&
        toggle.getAttribute('aria-expanded') === 'true'
      ) {
        event.preventDefault();
        setOpen(false, true);
      }
    });
    document.addEventListener('click', (event) => {
      if (
        toggle.getAttribute('aria-expanded') === 'true' &&
        !header.contains(event.target)
      )
        setOpen(false);
    });
    mobile.addEventListener('change', layout);
    header.dataset.navigationEnhanced = 'true';
    layout();
  }

  const tabs = [...document.querySelectorAll('[data-component-tab]')];
  const panels = [...document.querySelectorAll('[data-component-panel]')];
  if (tabs.length && tabs.length === panels.length) {
    function select(tab, focus = false) {
      for (const candidate of tabs) {
        const selected = candidate === tab;
        candidate.setAttribute('aria-selected', String(selected));
        candidate.tabIndex = selected ? 0 : -1;
        document.getElementById(
          candidate.getAttribute('aria-controls'),
        ).hidden = !selected;
      }
      if (focus) {
        tab.focus();
        tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }
    for (const tab of tabs) {
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.tabIndex = 0;
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (event) => {
        let index = tabs.indexOf(tab);
        if (event.key === 'ArrowRight') index = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft')
          index = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') index = 0;
        else if (event.key === 'End') index = tabs.length - 1;
        else return;
        event.preventDefault();
        select(tabs[index], true);
      });
    }
    const tablist = document.querySelector('[data-component-tabs]');
    tablist.hidden = false;
    const linkedTab = tabs.find(
      (tab) => '#' + tab.getAttribute('aria-controls') === location.hash,
    );
    select(linkedTab ?? tabs[0]);
    window.addEventListener('hashchange', () => {
      const linked = tabs.find(
        (tab) => '#' + tab.getAttribute('aria-controls') === location.hash,
      );
      if (linked) select(linked);
    });
  }

  // Highlight text tokens, never interpret an example as markup or executable code.
  for (const code of document.querySelectorAll('[data-json]')) {
    const text = code.textContent;
    const tokens =
      /"(?:\\.|[^"\\])*"\s*(?=:)|"(?:\\.|[^"\\])*"|\b(?:true|false|null)\b|-?\b\d+(?:\.\d+)?\b/g;
    const fragment = document.createDocumentFragment();
    let end = 0;
    for (const match of text.matchAll(tokens)) {
      fragment.append(document.createTextNode(text.slice(end, match.index)));
      const span = document.createElement('span');
      span.className = match[0].startsWith('"')
        ? text
            .slice(match.index + match[0].length)
            .trimStart()
            .startsWith(':')
          ? 'token-key'
          : 'token-string'
        : /^(true|false|null)$/.test(match[0])
          ? 'token-literal'
          : 'token-number';
      span.textContent = match[0];
      fragment.append(span);
      end = match.index + match[0].length;
    }
    fragment.append(document.createTextNode(text.slice(end)));
    code.replaceChildren(fragment);
  }

  for (const button of document.querySelectorAll('[data-copy-target]')) {
    const code = document.getElementById(button.dataset.copyTarget);
    if (!code) continue;
    button.hidden = false;
    button.addEventListener('click', async () => {
      const text = code.textContent;
      try {
        if (!navigator.clipboard?.writeText)
          throw new Error('Clipboard not available');
        await navigator.clipboard.writeText(text);
        announce(`${button.dataset.copyName ?? 'Code'} copied to clipboard.`);
      } catch {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(code);
        selection?.removeAllRanges();
        selection?.addRange(range);
        code.closest('pre')?.focus();
        announce(
          'Automatic copying is unavailable. The code is selected; use your device’s copy command.',
        );
      }
    });
  }
})();
