const { test } = require('node:test');
const assert = require('node:assert/strict');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { createTheme, ThemeProvider } = require('@mui/material/styles');
require('../../../tests/load-typescript.cjs')(require('typescript'));
const { default: FooterBar } = require('../src/components/layout/FooterBar.tsx');
const { default: LayoutShell } = require('../src/components/layout/LayoutShell.tsx');
const { lightTheme, darkTheme, getColors } = require('../src/theme/rtmTheme.ts');

test('light/dark themes keep the correct palette and distinct text colors', () => {
  assert.equal(lightTheme.palette.mode, 'light');
  assert.equal(darkTheme.palette.mode, 'dark');
  assert.notEqual(getColors(lightTheme).textPrimary, getColors(darkTheme).textPrimary);
});

test('footer renders configured legal links and version; null disables legal links', () => {
  const html = renderToStaticMarkup(React.createElement(FooterBar, {
    impressumPath: '/legal', datasecurityPath: '/privacy', version: 'test-1', copyrightText: 'Synthetic test',
  }));
  assert.match(html, /<footer/);
  assert.match(html, /href="\/legal"/);
  assert.match(html, /href="\/privacy"/);
  assert.ok(html.includes('test-1'));
  const hidden = renderToStaticMarkup(React.createElement(FooterBar, { impressumPath: null, datasecurityPath: null }));
  assert.doesNotMatch(hidden, /href=/);
});

test('mobile navigation opens separately while desktop keeps its permanent sidebar', () => {
  const previousStorage = globalThis.localStorage;
  globalThis.localStorage = { getItem: () => null, setItem: () => {} };
  try {
    const render = (mobile, showHeader = true) => {
      const theme = createTheme({ components: { MuiUseMediaQuery: { defaultProps: { ssrMatchMedia: () => ({ matches: mobile }) } } } });
      return renderToStaticMarkup(React.createElement(ThemeProvider, { theme },
        React.createElement(LayoutShell, {
          variant: 'sidebar', mode: 'light', onToggleTheme: () => {}, showHeader,
          pages: [{ id: 'events', label: 'Veranstaltungen' }],
        }, 'Seiteninhalt')));
    };
    const mobile = render(true);
    assert.match(mobile, /aria-label="Seitenmenü öffnen"/);
    assert.match(mobile, /aria-expanded="false"/);
    assert.ok(mobile.includes('Seiteninhalt'));
    assert.doesNotMatch(mobile, /Menü einklappen/);
    assert.match(render(true, false), /aria-label="Seitenmenü öffnen"/);
    const desktop = render(false);
    assert.match(desktop, /Menü einklappen/);
    assert.ok(desktop.includes('Veranstaltungen'));
    assert.doesNotMatch(desktop, /Seitenmenü öffnen/);
  } finally {
    if (previousStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = previousStorage;
  }
});
