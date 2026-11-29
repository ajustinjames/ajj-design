import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/index.js';
import { paper } from './_paper.js';

// Page-level styles for the sample layouts. Everything here is plain CSS on
// top of inkline tokens: the type scale, measure, rules and font features are
// all `--il-alias-*` custom properties, so the layouts follow the dark theme.
const pageStyles = html`
  <style>
    .il-page {
      max-width: 1080px;
      margin: 0 auto;
    }
    .il-masthead {
      text-align: center;
      padding-bottom: var(--il-alias-space-2);
      border-bottom: var(--il-alias-border-double) var(--il-alias-border-style-double) var(--il-alias-rule-color-ink);
    }
    .il-masthead__title {
      margin: 0;
      font-family: var(--il-alias-font-display);
      font-size: var(--il-alias-type-display-size);
      line-height: var(--il-alias-type-display-line-height);
      font-weight: 700;
      letter-spacing: var(--il-alias-type-display-tracking);
    }
    .il-masthead__meta {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: var(--il-alias-space-2);
      margin-top: var(--il-alias-space-2);
      padding-top: var(--il-alias-space-1);
      border-top: var(--il-alias-border-hairline) solid var(--il-alias-rule-color-ink);
      font-size: var(--il-alias-type-caption-size);
      font-variant-caps: var(--il-alias-font-feature-small-caps);
      letter-spacing: var(--il-alias-tracking-wide);
    }
    .il-overline {
      font-size: var(--il-alias-type-overline-size);
      font-weight: var(--il-alias-type-overline-weight);
      font-variant-caps: var(--il-alias-font-feature-small-caps);
      letter-spacing: var(--il-alias-type-overline-tracking);
      color: var(--il-alias-text-accent);
    }
    .il-headline {
      margin: var(--il-alias-space-2) 0;
      font-family: var(--il-alias-font-display);
      font-size: var(--il-alias-type-headline-size);
      line-height: var(--il-alias-type-headline-line-height);
      font-weight: var(--il-alias-type-headline-weight);
      letter-spacing: var(--il-alias-type-headline-tracking);
      max-width: var(--il-alias-measure-narrow);
      text-wrap: balance;
    }
    .il-dek {
      margin: 0 0 var(--il-alias-space-4);
      font-size: var(--il-alias-type-title-size);
      line-height: var(--il-alias-type-title-line-height);
      font-style: italic;
      font-weight: 400;
      color: var(--il-alias-text-muted);
      max-width: var(--il-alias-measure-base);
    }
    .il-byline {
      display: flex;
      align-items: center;
      gap: var(--il-alias-space-3);
      padding: var(--il-alias-space-3) 0;
      border-top: var(--il-alias-border-hairline) solid var(--il-alias-rule-color);
      border-bottom: var(--il-alias-border-hairline) solid var(--il-alias-rule-color);
      font-size: var(--il-alias-type-caption-size);
    }
    .il-byline strong {
      font-variant-caps: var(--il-alias-font-feature-small-caps);
      letter-spacing: var(--il-alias-tracking-wide);
    }
    .il-byline time { color: var(--il-alias-text-muted); }
    .il-layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 300px;
      gap: var(--il-alias-space-8);
      margin-top: var(--il-alias-space-6);
    }
    .il-layout > aside {
      border-left: var(--il-alias-border-hairline) solid var(--il-alias-rule-color);
      padding-left: var(--il-alias-space-6);
      display: flex;
      flex-direction: column;
      gap: var(--il-alias-space-6);
    }
    @media (max-width: 820px) {
      .il-layout { grid-template-columns: 1fr; }
      .il-layout > aside { border-left: none; padding-left: 0; }
    }
    .il-body {
      max-width: var(--il-alias-measure-base);
      font-size: var(--il-alias-type-body-size);
      line-height: var(--il-alias-type-body-line-height);
      font-variant-numeric: var(--il-alias-font-feature-figures-text);
      hyphens: auto;
    }
    .il-body p { margin: 0; }
    .il-body p + p { text-indent: var(--il-alias-paragraph-indent); }
    .il-body p.il-lede::first-letter {
      float: left;
      font-family: var(--il-alias-font-display);
      font-size: 4.1em;
      line-height: 0.82;
      font-weight: 600;
      padding: 0.06em 0.08em 0 0;
      color: var(--il-alias-text-accent);
    }
    .il-body h2 {
      margin: var(--il-alias-paragraph-spacing) 0 var(--il-alias-space-2);
      font-size: var(--il-alias-type-title-size);
      line-height: var(--il-alias-type-title-line-height);
      font-weight: var(--il-alias-type-title-weight);
    }
    .il-pullquote {
      margin: var(--il-alias-space-6) 0;
      padding: var(--il-alias-space-4) 0;
      border-top: var(--il-alias-border-rule) solid var(--il-alias-rule-color-ink);
      border-bottom: var(--il-alias-border-hairline) solid var(--il-alias-rule-color-ink);
      font-family: var(--il-alias-font-display);
      font-size: var(--il-alias-type-title-size);
      line-height: var(--il-alias-type-title-line-height);
      font-style: italic;
      text-wrap: balance;
    }
    .il-pullquote cite {
      display: block;
      margin-top: var(--il-alias-space-2);
      font-size: var(--il-alias-type-caption-size);
      font-style: normal;
      font-variant-caps: var(--il-alias-font-feature-small-caps);
      letter-spacing: var(--il-alias-tracking-wide);
      color: var(--il-alias-text-muted);
    }
    .il-figures {
      width: 100%;
      margin: var(--il-alias-space-6) 0;
      border-collapse: collapse;
      font-size: var(--il-alias-type-caption-size);
      font-variant-numeric: var(--il-alias-font-feature-figures-data);
    }
    .il-figures caption {
      text-align: left;
      font-weight: var(--il-alias-font-weight-bold);
      padding-bottom: var(--il-alias-space-2);
      border-bottom: var(--il-alias-border-rule) solid var(--il-alias-rule-color-ink);
    }
    .il-figures th,
    .il-figures td {
      padding: var(--il-alias-space-1) var(--il-alias-space-2);
      border-bottom: var(--il-alias-border-hairline) solid var(--il-alias-rule-color);
      text-align: right;
    }
    .il-figures th:first-child,
    .il-figures td:first-child { text-align: left; padding-left: 0; }
    .il-figures thead th {
      font-weight: var(--il-alias-font-weight-bold);
      font-variant-caps: var(--il-alias-font-feature-small-caps);
      letter-spacing: var(--il-alias-tracking-wide);
    }
    .il-footnote-ref {
      font: inherit;
      font-size: 0.7em;
      vertical-align: super;
      line-height: 0;
      background: none;
      border: none;
      padding: 0 0.1em;
      color: var(--il-alias-text-accent);
      cursor: help;
    }
    .il-footnote-ref:focus-visible {
      outline: var(--il-alias-focus-width) solid var(--il-alias-focus-color);
      outline-offset: 1px;
    }
    .il-aside-title {
      margin: 0 0 var(--il-alias-space-3);
      font-size: var(--il-alias-type-overline-size);
      font-weight: var(--il-alias-type-overline-weight);
      font-variant-caps: var(--il-alias-font-feature-small-caps);
      letter-spacing: var(--il-alias-type-overline-tracking);
    }
    .il-brief {
      margin: 0;
      padding: 0;
      list-style: none;
      font-size: var(--il-alias-type-caption-size);
      line-height: var(--il-alias-line-height-snug);
    }
    .il-brief li { padding: var(--il-alias-space-2) 0; }
    .il-brief li + li { border-top: var(--il-alias-border-hairline) solid var(--il-alias-rule-color); }
    .il-form { display: flex; flex-direction: column; gap: var(--il-alias-space-3); }
    .il-tags { display: flex; flex-wrap: wrap; gap: var(--il-alias-space-2); margin-top: var(--il-alias-space-6); }
    .il-specimen { display: flex; flex-direction: column; gap: var(--il-alias-space-6); max-width: 880px; }
    .il-specimen__row {
      display: grid;
      grid-template-columns: 160px minmax(0, 1fr);
      gap: var(--il-alias-space-4);
      align-items: baseline;
      padding-bottom: var(--il-alias-space-4);
      border-bottom: var(--il-alias-border-hairline) solid var(--il-alias-rule-color);
    }
    .il-specimen__name {
      font-size: var(--il-alias-type-caption-size);
      font-variant-caps: var(--il-alias-font-feature-small-caps);
      letter-spacing: var(--il-alias-tracking-wide);
      color: var(--il-alias-text-muted);
    }
    .il-specimen__name code { font-family: var(--il-alias-font-mono); font-variant-caps: normal; letter-spacing: 0; font-size: 0.75rem; display: block; }
  </style>
`;

const meta: Meta = {
  title: 'Inkline/Examples',
  decorators: [paper],
};

export default meta;
type Story = StoryObj;

export const Article: Story = {
  render: () => html`
    ${pageStyles}
    <div class="il-page">
      <header class="il-masthead">
        <h1 class="il-masthead__title">The Inkline Review</h1>
        <div class="il-masthead__meta">
          <span>Vol. 12, No. 48</span>
          <span>Sunday, 29 November 2026</span>
          <span>Late edition</span>
        </div>
      </header>

      <article>
        <div style="margin-top: var(--il-alias-space-6);">
          <il-breadcrumb>
            <li><a href="#">Home</a></li>
            <li><a href="#">Culture</a></li>
            <li aria-current="page">Books</li>
          </il-breadcrumb>
        </div>

        <div style="margin-top: var(--il-alias-space-4); display:flex; gap: var(--il-alias-space-2); align-items: baseline;">
          <span class="il-overline">The long read</span>
          <il-badge tone="accent">Exclusive</il-badge>
        </div>
        <h2 class="il-headline">The quiet return of the printed page</h2>
        <p class="il-dek">
          Independent presses sold 1,240,000 books last year. Their readers say the reason is
          not nostalgia but attention.
        </p>

        <div class="il-byline">
          <il-avatar initials="MR"></il-avatar>
          <div>
            <strong>By Mara Reyes</strong><br />
            <time datetime="2026-11-29">29 November 2026 · 14 min read</time>
          </div>
        </div>

        <div class="il-layout">
          <div class="il-body">
            <p class="il-lede">
              On a wet Tuesday in 1987, a printer named Edith Varga set the first line of a poetry
              pamphlet by hand. Thirty-nine years later her shop still runs, and its 2026 list sold
              out in eleven days. “People want something that stays where they left it,” she says.
            </p>
            <p>
              The numbers bear her out. Across 214 small presses surveyed this autumn, print runs
              rose by 18 per cent, while the average reader finished 3.4 more books than in 2023.<button
                id="fn-1" class="il-footnote-ref" type="button" aria-label="Footnote 1">1</button>
              <il-tooltip for="fn-1">Survey of 214 independent presses, September–October 2026.</il-tooltip>
              Publishers who once chased screens now print <em>fewer, better</em> books, and a
              growing number of them set type with tools like
              <il-code inline>pnpm tokens:build</il-code> before a single sheet is pressed.
            </p>

            <blockquote class="il-pullquote">
              “A page is the last interface that never asks you for anything.”
              <cite>Edith Varga, printer</cite>
            </blockquote>

            <h2>A measure of attention</h2>
            <p>
              Designers call the length of a line its <il-link><a href="#">measure</a></il-link>.
              Between 45 and 75 characters, the eye returns to the next line without effort; past
              that, readers lose their place. Inkline keeps body copy near 66 characters, sets
              figures as old-style numerals so they sit in the text, and saves lining, tabular
              figures for data like the table below.
            </p>

            <table class="il-figures">
              <caption>Small-press output, 2023–2026</caption>
              <thead>
                <tr><th scope="col">Year</th><th scope="col">Titles</th><th scope="col">Copies sold</th><th scope="col">Change</th></tr>
              </thead>
              <tbody>
                <tr><td>2023</td><td>1,082</td><td>968,400</td><td>—</td></tr>
                <tr><td>2024</td><td>1,147</td><td>1,021,750</td><td>+5.5%</td></tr>
                <tr><td>2025</td><td>1,190</td><td>1,105,300</td><td>+8.2%</td></tr>
                <tr><td>2026</td><td>1,231</td><td>1,240,000</td><td>+12.2%</td></tr>
              </tbody>
            </table>

            <p>
              Not everyone is convinced. Paper costs climbed 31 per cent in two years, and several
              presses have paused their lists. Still, Varga is setting another pamphlet this week.
              “Ink is patient,” she says. “So are readers, if you let them be.”
            </p>

            <div style="margin-top: var(--il-alias-space-6);">
              <il-alert tone="info">
                <span slot="header">Correction</span>
                An earlier version of this article misstated the number of presses surveyed. It was 214, not 241.
              </il-alert>
            </div>

            <div class="il-tags">
              <il-tag>Publishing</il-tag>
              <il-tag>Typography</il-tag>
              <il-tag>Independent presses</il-tag>
            </div>
          </div>

          <aside>
            <il-card elevation="3">
              <h3 slot="header">In brief</h3>
              <ul class="il-brief">
                <li>Small presses sold 1,240,000 books in 2026, up 12 per cent.</li>
                <li>Paper prices rose 31 per cent since 2024.</li>
                <li>Readers finished 3.4 more books a year on average.</li>
              </ul>
            </il-card>

            <section>
              <h3 class="il-aside-title">Reading progress</h3>
              <il-progress value="62"><progress value="62" max="100" aria-label="Reading progress"></progress></il-progress>
            </section>

            <il-divider style="--il-divider-style: double; --il-divider-width: 3px;"></il-divider>

            <form class="il-form" @submit=${(e: Event) => e.preventDefault()}>
              <h3 class="il-aside-title" style="margin:0;">The Sunday letter</h3>
              <il-input label-for="nl-email">
                <label slot="label" for="nl-email">Email</label>
                <input id="nl-email" type="email" placeholder="you@example.com" />
              </il-input>
              <il-helper-text for="nl-email">One letter a week. Unsubscribe at any time.</il-helper-text>
              <il-select>
                <select aria-label="Edition">
                  <option>Morning edition</option>
                  <option>Evening edition</option>
                </select>
              </il-select>
              <il-radio>
                <input type="radio" id="fmt-print" name="fmt" checked />
                <label for="fmt-print">Print and digital</label>
              </il-radio>
              <il-radio>
                <input type="radio" id="fmt-digital" name="fmt" />
                <label for="fmt-digital">Digital only</label>
              </il-radio>
              <il-checkbox>
                <input type="checkbox" id="nl-terms" />
                <label for="nl-terms">Also send the books supplement</label>
              </il-checkbox>
              <il-toggle>
                <input type="checkbox" id="nl-reader" aria-label="Reader mode" />
                <label for="nl-reader">Reader mode</label>
              </il-toggle>
              <div style="display:flex; gap: var(--il-alias-space-2); flex-wrap: wrap;">
                <il-btn variant="primary"><button type="submit">Subscribe</button></il-btn>
                <il-btn variant="ghost"><button type="button">Not now</button></il-btn>
              </div>
            </form>
          </aside>
        </div>
      </article>
    </div>
  `,
};

const specimen = (name: string, token: string, sample: string, extra = '') => html`
  <div class="il-specimen__row">
    <div class="il-specimen__name">${name}<code>--il-alias-type-${token}-*</code></div>
    <div
      style="
        font-family: var(--il-alias-font-${token === 'display' || token === 'headline' ? 'display' : 'text'});
        font-size: var(--il-alias-type-${token}-size);
        line-height: var(--il-alias-type-${token}-line-height);
        font-weight: var(--il-alias-type-${token}-weight);
        letter-spacing: var(--il-alias-type-${token}-tracking);
        ${extra}
      "
    >${sample}</div>
  </div>
`;

export const TypeSpecimen: Story = {
  render: () => html`
    ${pageStyles}
    <div class="il-specimen">
      ${specimen('Display', 'display', 'The Inkline Review')}
      ${specimen('Headline', 'headline', 'The quiet return of the printed page')}
      ${specimen('Title', 'title', 'A measure of attention')}
      ${specimen('Body', 'body', 'Between 45 and 75 characters, the eye returns to the next line without effort. In 1987 a printer set 1,240 lines by hand.', 'max-width: var(--il-alias-measure-base);')}
      ${specimen('Caption', 'caption', 'Edith Varga in her shop, 2026. Photograph by the author.', 'font-style: italic;')}
      ${specimen('Overline', 'overline', 'The long read · Culture', 'font-variant-caps: var(--il-alias-font-feature-small-caps);')}
      <div class="il-specimen__row">
        <div class="il-specimen__name">Figures<code>--il-alias-font-feature-figures-*</code></div>
        <div style="font-size: var(--il-alias-type-title-size); display:flex; flex-direction:column; gap: var(--il-alias-space-2);">
          <span style="font-variant-numeric: var(--il-alias-font-feature-figures-text);">Old-style 0123456789 in running text</span>
          <span style="font-variant-numeric: var(--il-alias-font-feature-figures-data);">Lining, tabular 0123456789 for data</span>
        </div>
      </div>
      <div class="il-specimen__row">
        <div class="il-specimen__name">Rules<code>--il-alias-border-*</code></div>
        <div style="display:flex; flex-direction:column; gap: var(--il-alias-space-4);">
          <il-divider tone="muted"></il-divider>
          <il-divider></il-divider>
          <il-divider style="--il-divider-width: 2px;"></il-divider>
          <il-divider style="--il-divider-style: double; --il-divider-width: 3px;"></il-divider>
        </div>
      </div>
    </div>
  `,
};
