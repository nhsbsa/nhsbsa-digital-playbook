/**
 * @jest-environment jsdom
 */
/* global document, window, Element, KeyboardEvent, MouseEvent, FocusEvent */

const SearchAutocomplete = require('../../_javascripts/search-autocomplete');

const page = (title, url = '/page/') => ({
  data: () => Promise.resolve({ meta: { title }, url }),
});

const flush = () => new Promise(jest.requireActual('timers').setImmediate);

const key = (name) =>
  new KeyboardEvent('keydown', { key: name, cancelable: true });

describe('SearchAutocomplete', () => {
  let input, wrap, listbox, pagefind, load;

  beforeEach(() => {
    jest.useFakeTimers();
    Element.prototype.scrollIntoView = jest.fn(); // not in jsdom
    document.body.innerHTML =
      '<div id="wrap-search"><form action="/nhsbsa-digital-playbook/search/">' +
      '<input id="search-field" type="search"></form></div>';
    input = document.getElementById('search-field');
    wrap = document.getElementById('wrap-search');
    pagefind = {
      options: jest.fn(() => Promise.resolve()),
      search: jest.fn(() =>
        Promise.resolve({ results: [page('Alpha'), page('Beta')] }),
      ),
    };
    load = jest.fn(() => Promise.resolve(pagefind));
    SearchAutocomplete.init(load);
    listbox = document.getElementById('search-suggestions');
  });

  afterEach(() => {
    jest.useRealTimers();
    document.body.innerHTML = '';
  });

  async function type(query) {
    input.value = query;
    input.dispatchEvent(new Event('input'));
    jest.advanceTimersByTime(200);
    await flush();
  }

  const options = () => [...listbox.querySelectorAll('[role="option"]')];
  const active = () =>
    document.getElementById(input.getAttribute('aria-activedescendant'));

  test('shouldDoNothingWhenHeaderSearchIsMissing', () => {
    // Given
    document.body.innerHTML = '';

    // When
    const initialise = () => SearchAutocomplete.init(load);

    // Then
    expect(initialise).not.toThrow();
  });

  test('shouldRenderClosedComboboxWhenInitialised', () => {
    // Then
    expect(input.getAttribute('role')).toBe('combobox');
    expect(input.getAttribute('aria-controls')).toBe('search-suggestions');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(listbox.getAttribute('role')).toBe('listbox');
    expect(listbox.hidden).toBe(true);
  });

  test('shouldNotSearchWhenQueryIsShorterThanTwoCharacters', async () => {
    // When
    await type(' a ');

    // Then
    expect(load).not.toHaveBeenCalled();
    expect(listbox.hidden).toBe(true);
  });

  test('shouldSearchOnceWithLatestQueryWhenTypingWithinDebounce', async () => {
    // Given
    input.value = 'de';
    input.dispatchEvent(new Event('input'));
    jest.advanceTimersByTime(150);

    // When
    await type('design');

    // Then
    expect(pagefind.search).toHaveBeenCalledTimes(1);
    expect(pagefind.search).toHaveBeenCalledWith('design');
  });

  test('shouldLoadPagefindFromSitePathWhenSearching', async () => {
    // When
    await type('design');

    // Then
    expect(load).toHaveBeenCalledWith(
      'http://localhost/nhsbsa-digital-playbook/pagefind/pagefind.js',
    );
  });

  test('shouldShowResultsAndAllResultsLinkWhenSearchMatches', async () => {
    // When
    await type('design & research');

    // Then
    const links = listbox.querySelectorAll('a');
    expect(listbox.hidden).toBe(false);
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect([...links].map((a) => a.textContent)).toEqual([
      'Alpha',
      'Beta',
      'View all results for "design & research"',
    ]);
    expect(new URL(links[2].href).searchParams.get('q')).toBe(
      'design & research',
    );
    expect(wrap.querySelector('[role="status"]').textContent).toContain(
      '2 suggested pages',
    );
  });

  test('shouldLimitSuggestionsToFiveWhenManyResultsMatch', async () => {
    // Given
    pagefind.search.mockResolvedValue({
      results: ['A', 'B', 'C', 'D', 'E', 'F'].map((t) => page(t)),
    });

    // When
    await type('design');

    // Then
    expect(options()).toHaveLength(6);
  });

  test('shouldOfferFullSearchWhenNothingMatches', async () => {
    // Given
    pagefind.search.mockResolvedValue({ results: [] });

    // When
    await type('zzz');

    // Then
    expect(listbox.textContent).toBe('Search the playbook for "zzz"');
  });

  test('shouldKeepLatestResultsWhenOlderSearchFinishesLast', async () => {
    // Given
    const pending = {};
    pagefind.search.mockImplementation(
      (q) => new Promise((resolve) => (pending[q] = resolve)),
    );
    await type('design');
    await type('research');

    // When
    pending.research({ results: [page('Research guidance')] });
    await flush();
    pending.design({ results: [page('Old design result')] });
    await flush();

    // Then
    expect(listbox.textContent).toContain('Research guidance');
    expect(listbox.textContent).not.toContain('Old design result');
    expect(load).toHaveBeenCalledTimes(1);
  });

  test('shouldMoveAndWrapActiveOptionWhenArrowKeysArePressed', async () => {
    // Given
    await type('design');
    const down = key('ArrowDown');

    // When
    input.dispatchEvent(down);
    const first = active();
    input.dispatchEvent(key('ArrowUp'));
    const wrappedUp = active();
    input.dispatchEvent(key('ArrowDown'));
    const wrappedDown = active();

    // Then
    expect(down.defaultPrevented).toBe(true);
    expect(first.textContent).toBe('Alpha');
    expect(first.getAttribute('aria-selected')).toBe('true');
    expect(wrappedUp.textContent).toContain('View all results');
    expect(wrappedDown.textContent).toBe('Alpha');
  });

  test('shouldOpenActiveOptionWhenEnterIsPressed', async () => {
    // Given
    pagefind.search.mockResolvedValue({ results: [page('Target', '#target')] });
    await type('target');
    input.dispatchEvent(key('ArrowDown'));
    const enter = key('Enter');

    // When
    input.dispatchEvent(enter);

    // Then
    expect(enter.defaultPrevented).toBe(true);
    expect(window.location.hash).toBe('#target');
  });

  test('shouldSubmitFormWhenEnterIsPressedWithoutActiveOption', async () => {
    // Given
    await type('design');
    const enter = key('Enter');

    // When
    input.dispatchEvent(enter);

    // Then
    expect(enter.defaultPrevented).toBe(false);
  });

  test('shouldKeepQueryAndAllowSubmitWhenEscapeClosesSuggestions', async () => {
    // Given
    await type('design');
    input.dispatchEvent(key('ArrowDown'));
    const escape = key('Escape');

    // When
    input.dispatchEvent(escape);
    const enter = key('Enter');
    const down = key('ArrowDown');
    input.dispatchEvent(enter);
    input.dispatchEvent(down);

    // Then
    expect(escape.defaultPrevented).toBe(true);
    expect(input.value).toBe('design');
    expect(listbox.hidden).toBe(true);
    expect(enter.defaultPrevented).toBe(false);
    expect(down.defaultPrevented).toBe(false);
  });

  test('shouldKeepSuggestionsOpenWhenFocusMovesWithinSearch', async () => {
    // Given
    await type('design');

    // When
    input.dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: listbox.querySelector('a'),
      }),
    );

    // Then
    expect(listbox.hidden).toBe(false);
  });

  test('shouldKeepFocusInInputWhenSuggestionIsPressed', async () => {
    // Given
    await type('design');
    const press = new MouseEvent('mousedown', {
      bubbles: true,
      cancelable: true,
    });

    // When
    listbox.querySelector('a').dispatchEvent(press);

    // Then
    expect(press.defaultPrevented).toBe(true);
  });

  test.each([
    ['EscapeIsPressed', () => input.dispatchEvent(key('Escape'))],
    [
      'QueryIsCleared',
      () => {
        input.value = '';
        input.dispatchEvent(new Event('input'));
      },
    ],
    [
      'ClickIsOutsideSearch',
      () => {
        input.dispatchEvent(
          new FocusEvent('focusout', { bubbles: true, relatedTarget: null }),
        );
        document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      },
    ],
    [
      'FocusLeavesSearch',
      () =>
        input.dispatchEvent(
          new FocusEvent('focusout', {
            bubbles: true,
            relatedTarget: document.body,
          }),
        ),
    ],
  ])('shouldStayClosedWhen%sBeforeResultsArrive', async (_, dismiss) => {
    // Given
    let resolveSearch;
    pagefind.search.mockReturnValue(
      new Promise((resolve) => (resolveSearch = resolve)),
    );
    await type('design');

    // When
    dismiss();
    resolveSearch({ results: [page('Design guidance')] });
    await flush();

    // Then
    expect(listbox.hidden).toBe(true);
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.hasAttribute('aria-activedescendant')).toBe(false);
  });

  test('shouldRetryLoadingPagefindWhenEarlierLoadFailed', async () => {
    // Given
    load.mockRejectedValueOnce(new Error('offline'));
    await type('design');
    const closedAfterFailure = listbox.hidden;

    // When
    await type('research');

    // Then
    expect(closedAfterFailure).toBe(true);
    expect(load).toHaveBeenCalledTimes(2);
    expect(listbox.hidden).toBe(false);
  });
});
