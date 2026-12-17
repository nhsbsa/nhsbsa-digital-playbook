/* global document, window */
// Header search suggestions from the Pagefind index, as a WAI-ARIA combobox.
(function () {
  'use strict';

  function init(loadPagefind = (path) => import(path)) {
    const input = document.getElementById('search-field');
    const wrap = document.getElementById('wrap-search');
    if (!input || !wrap) return;
    const form = input.closest('form');
    const pagefindUrl = new URL('../pagefind/pagefind.js', form.action).href;

    const listbox = document.createElement('ul');
    listbox.id = 'search-suggestions';
    listbox.className = 'app-search-suggestions';
    listbox.setAttribute('role', 'listbox');
    listbox.setAttribute('aria-label', 'Suggested pages');
    listbox.hidden = true;
    const status = document.createElement('span');
    status.className = 'nhsuk-u-visually-hidden';
    status.setAttribute('role', 'status');
    wrap.append(listbox, status);

    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-controls', listbox.id);
    input.setAttribute('aria-expanded', 'false');
    input.setAttribute('aria-label', 'Search the playbook');
    input.placeholder = 'Search the playbook';
    form.setAttribute('aria-label', 'Search the playbook');

    let pagefind;
    let timer;
    let version = 0;
    let activeIndex = -1;

    const options = () => listbox.querySelectorAll('[role="option"]');

    function setActive(index) {
      activeIndex = index;
      options().forEach((option, i) =>
        option.setAttribute('aria-selected', String(i === index)),
      );
      if (index < 0) return input.removeAttribute('aria-activedescendant');
      options()[index].scrollIntoView({ block: 'nearest' });
      input.setAttribute('aria-activedescendant', options()[index].id);
    }

    function close() {
      version++;
      clearTimeout(timer);
      listbox.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      status.textContent = '';
      setActive(-1);
    }

    function render(items) {
      listbox.replaceChildren(
        ...items.map(({ title, url }, i) => {
          const li = document.createElement('li');
          const link = document.createElement('a');
          li.setAttribute('role', 'none');
          link.id = 'suggestion-' + i;
          link.className = 'app-search-suggestions__link';
          link.setAttribute('role', 'option');
          link.setAttribute('aria-selected', 'false');
          link.tabIndex = -1;
          link.href = url;
          link.textContent = title;
          li.append(link);
          return li;
        }),
      );
      listbox.hidden = false;
      input.setAttribute('aria-expanded', 'true');
    }

    function suggest() {
      const query = input.value.trim();
      close();
      if (query.length < 2) return;
      const current = version;

      timer = setTimeout(async () => {
        try {
          pagefind =
            pagefind ||
            loadPagefind(pagefindUrl).catch((error) => {
              pagefind = null; // retry on the next search
              throw error;
            });
          const search = await (await pagefind).search(query);
          const pages = await Promise.all(
            search.results.slice(0, 5).map((result) => result.data()),
          );
          if (current !== version) return;
          const all = new URL(form.action);
          all.searchParams.set('q', query);
          render([
            ...pages.map((p) => ({ title: p.meta.title, url: p.url })),
            {
              title: pages.length
                ? 'View all results for "' + query + '"'
                : 'Search the playbook for "' + query + '"',
              url: all.href,
            },
          ]);
          status.textContent = pages.length
            ? pages.length +
              ' suggested pages. Use the up and down arrow keys to choose a page, or press Enter to see all results.'
            : 'No suggested pages. Press Enter to search the playbook.';
        } catch {
          if (current === version) close();
        }
      }, 200);
    }

    input.addEventListener('input', suggest);
    input.addEventListener('focus', suggest);
    form.addEventListener('submit', close);
    // Keep focus in the input so focusout does not close the list mid-click.
    listbox.addEventListener('mousedown', (e) => e.preventDefault());
    wrap.addEventListener('focusout', (e) => {
      if (!wrap.contains(e.relatedTarget)) close();
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        // Native search inputs clear on Escape. Keep the query for Enter.
        if (input.value) e.preventDefault();
        return close();
      }
      const count = options().length;
      if (listbox.hidden || !count) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActive((activeIndex + 1) % count);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActive(activeIndex > 0 ? activeIndex - 1 : count - 1);
      } else if (e.key === 'Enter' && activeIndex >= 0) {
        e.preventDefault();
        window.location.href = options()[activeIndex].href;
      }
    });
  }

  if (typeof module !== 'undefined' && module.exports)
    module.exports = { init };
  else init();
})();
