/* global document, window, PagefindUI */
(function () {
  'use strict';

  if (typeof PagefindUI === 'undefined') {
    document.getElementById('search-unavailable').hidden = false;
    return;
  }

  // Pagefind finds its index and the site base URL from this script's src.
  const search = new PagefindUI({
    element: '#search-results',
    showSubResults: true,
    showImages: false,
    resetStyles: false,
    excerptLength: 24,
    translations: {
      placeholder: 'For example, accessibility',
      search_label: 'Search the playbook',
      clear_search: 'Clear search',
      zero_results:
        'No results for [SEARCH_TERM]. Check the spelling or try fewer or different words.',
    },
  });

  const container = document.getElementById('search-results');
  const input = container.querySelector('input');
  input.id = 'playbook-search';
  input.setAttribute('aria-describedby', 'search-hint');

  // Keep ?q= in step with the query so a search can be shared or revisited.
  function setQuery(query) {
    const url = new URL(window.location.href);
    if (query.trim()) url.searchParams.set('q', query.trim());
    else url.searchParams.delete('q');
    window.history.replaceState(null, '', url);
  }

  input.addEventListener('input', () => setQuery(input.value));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setQuery('');
  });
  container
    .querySelector('.pagefind-ui__search-clear')
    .addEventListener('click', () => {
      setQuery('');
      input.focus();
    });

  search.triggerSearch(
    new URLSearchParams(window.location.search).get('q') || '',
  );
})();
