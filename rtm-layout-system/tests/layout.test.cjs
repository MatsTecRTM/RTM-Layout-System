const { test } = require('node:test');
const assert = require('node:assert/strict');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { createTheme, ThemeProvider } = require('@mui/material/styles');
require('../../../tests/load-typescript.cjs')(require('typescript'));
const { default: FooterBar } = require('../src/components/layout/FooterBar.tsx');
const { default: LayoutShell } = require('../src/components/layout/LayoutShell.tsx');
const { default: PhoneLayout } = require('../src/components/layout/PhoneLayout.tsx');
const { lightTheme, darkTheme, getColors } = require('../src/theme/rtmTheme.ts');

function renderAtViewport(element, mobile) {
  const previousStorage = globalThis.localStorage;
  globalThis.localStorage = { getItem: () => null, setItem: () => {} };
  try {
    const theme = createTheme({ components: { MuiUseMediaQuery: { defaultProps: { ssrMatchMedia: () => ({ matches: mobile }) } } } });
    return renderToStaticMarkup(React.createElement(ThemeProvider, { theme }, element));
  } finally {
    if (previousStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = previousStorage;
  }
}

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
  const render = (mobile, showHeader = true) => renderAtViewport(React.createElement(LayoutShell, {
    variant: 'sidebar', mode: 'light', onToggleTheme: () => {}, showHeader,
    user: { name: 'Testperson' },
    pages: [{ id: 'events', label: 'Veranstaltungen', children: [{ id: 'archive', label: 'Archiv' }] }],
    selectedPage: 'archive',
  }, 'Seiteninhalt'), mobile);

  const mobile = render(true);
  assert.match(mobile, /<button[^>]+aria-label="Seitenmenü öffnen"[^>]+aria-haspopup="dialog"[^>]+aria-expanded="false"/);
  assert.ok(mobile.includes('Seiteninhalt'));
  assert.doesNotMatch(mobile, /Menü einklappen|Mobile Schnellnavigation/);
  assert.match(render(true, false), /<button[^>]+aria-label="Seitenmenü öffnen"[^>]+aria-haspopup="dialog"[^>]+aria-expanded="false"/);
  const desktop = render(false);
  assert.match(desktop, /<button[^>]+aria-label="Testperson: Kontomenü"[^>]+aria-haspopup="menu"/);
  assert.match(desktop, /<nav[^>]+aria-label="Seitennavigation"/);
  assert.match(desktop, /Menü einklappen/);
  assert.match(desktop, /<button[^>]+aria-expanded="true"[^>]*>(?:(?!<\/button>)[\s\S])*?Veranstaltungen/);
  assert.match(desktop, /<button[^>]+aria-current="page"[^>]*>(?:(?!<\/button>)[\s\S])*?Archiv/);
  assert.doesNotMatch(desktop, /Seitenmenü öffnen/);
});

test('phone template shows up to four ordered shortcuts with one drawer opener and a current page', () => {
  const pages = [
    { id: 'home', label: 'Übersicht' },
    { id: 'calendar', label: 'Termine', children: [{ id: 'archive', label: 'Archiv' }] },
    { id: 'reports', label: 'Berichte' },
    { id: 'help', label: 'Hilfe' },
  ];
  const props = { productTitle: 'Arbeitsbereich', mode: 'light', onToggleTheme: () => {}, pages, selectedPage: 'archive', onSelectPage: () => {} };
  const render = (mobile, mobilePageIds) => renderAtViewport(React.createElement(PhoneLayout, {
    ...props, mobilePageIds,
  }, 'Seiteninhalt'), mobile);
  const ids = ['reports', 'missing', 'archive', 'reports', 'home', 'calendar', 'help'];
  const mobile = render(true, ids);
  assert.match(mobile, /<header\b[^>]*>(?:(?!<\/header>)[\s\S])*?Arbeitsbereich/);
  const nav = mobile.match(/<nav[^>]+aria-label="Mobile Schnellnavigation"[^>]*>([\s\S]*?)<\/nav>/);
  assert.ok(nav);
  assert.match(nav[1], /Berichte[\s\S]*?aria-current="page"[^>]*>(?:(?!<\/button>)[\s\S])*?Archiv[\s\S]*?Übersicht[\s\S]*?Termine[\s\S]*?aria-haspopup="dialog"/);
  assert.doesNotMatch(nav[1], /Hilfe/);
  assert.equal((nav[1].match(/<button\b/g) ?? []).length, 5);
  assert.equal((mobile.match(/aria-label="Seitenmenü öffnen"/g) ?? []).length, 1);

  const desktop = render(false, ids);
  assert.doesNotMatch(desktop, /Mobile Schnellnavigation/);
  assert.match(desktop, /<nav[^>]+aria-label="Seitennavigation"/);
  assert.match(desktop, /Hilfe/);
  const withoutShortcuts = render(true, ['missing']);
  assert.doesNotMatch(withoutShortcuts, /Mobile Schnellnavigation/);
  assert.match(withoutShortcuts, /aria-label="Seitenmenü öffnen"/);
});

test('SUITE-NAV-3: a third menu level opens around the selected page inside its expanded parent', () => {
  const html = renderAtViewport(React.createElement(LayoutShell, {
    variant: 'sidebar', mode: 'light', onToggleTheme: () => {},
    pages: [{ id: 'accounting', label: 'Accounting', children: [
      { id: 'income', label: 'Income' },
      { id: 'expenses', label: 'Expenses', children: [{ id: 'expense', label: 'Receipts' }, { id: 'invoice-inbox', label: 'E-invoice inbox' }] },
    ] }],
    selectedPage: 'invoice-inbox',
  }, 'Content'), false);
  assert.match(html, /<button[^>]+aria-expanded="true"[^>]*>(?:(?!<\/button>)[\s\S])*?Accounting/);
  assert.match(html, /<button[^>]+aria-expanded="true"[^>]*>(?:(?!<\/button>)[\s\S])*?Expenses/);
  assert.match(html, /<button[^>]+aria-current="page"[^>]*>(?:(?!<\/button>)[\s\S])*?E-invoice inbox/);
  assert.doesNotMatch(html, /<button[^>]+aria-current="page"[^>]*>(?:(?!<\/button>)[\s\S])*?Receipts/);
});

test('SUITE-LOOK-1: liquid surface keeps a solid fallback and honours reduced transparency', () => {
  const { liquidSurface } = require('../src/theme/liquidSurface.ts');
  const style = liquidSurface('#123456');
  assert.equal(style.backgroundColor, '#123456');
  const glass = style['@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))'];
  assert.match(glass.backdropFilter, /blur\(/);
  assert.match(glass.backgroundColor, /color-mix\(in srgb, #123456/);
  assert.equal(style['@media (prefers-reduced-transparency: reduce)'].backdropFilter, 'none');
});
