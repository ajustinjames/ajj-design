import { expect } from '@open-wc/testing';
import * as components from '../src/index.js';
import { firstPaintCss, firstPaintEntries } from '../scripts/first-paint-css.mjs';

// Each case renders twice: as the real element, and under a tag that is never
// defined, which is what the page shows before the components load. Both must
// compute to the same styles and boxes, or the page shifts on upgrade.
const undefinedEntries = firstPaintEntries(components).map((entry) => ({
  ...entry,
  tag: entry.tag.replace('hl-', 'pre-'),
}));

const table =
  '<table><caption>Caption</caption><thead><tr><th>Name</th><th>Value</th></tr></thead>' +
  '<tbody><tr><th>One</th><td>1</td></tr><tr><td>Two</td><td>2</td></tr></tbody>' +
  '<tfoot><tr><td>Total</td><td>3</td></tr></tfoot></table>';

const cases = [
  '<hl-btn><button>Default</button></hl-btn>',
  '<hl-btn variant="default" size="md"><button>Default</button></hl-btn>',
  '<hl-btn variant="primary"><a href="#x">Primary</a></hl-btn>',
  '<hl-btn variant="ghost" size="sm"><button>Ghost</button></hl-btn>',
  '<hl-btn variant="primary" disabled><button disabled>Disabled</button></hl-btn>',
  '<hl-input><label slot="label">Name</label><input value="x"><span slot="unit">kg</span></hl-input>',
  '<hl-input density="compact" state="error"><input value="x"></hl-input>',
  '<hl-input data-type="clinical" state="success"><input value="x"></hl-input>',
  '<hl-input disabled><textarea disabled>x</textarea></hl-input>',
  '<hl-select><select><option>One</option></select></hl-select>',
  '<hl-select state="error" disabled><select disabled><option>One</option></select></hl-select>',
  '<hl-card><p>Body</p></hl-card>',
  '<hl-card elevation="3" interactive><h2 slot="header">Title</h2><p>Body</p></hl-card>',
  '<hl-tag>Tag</hl-tag>',
  '<hl-tag dismissible>Tag<button slot="dismiss">x</button></hl-tag>',
  '<hl-helper-text>Hint</hl-helper-text>',
  '<hl-error-message>Wrong</hl-error-message>',
  '<hl-alert>Body only</hl-alert>',
  '<hl-dialog><h2 slot="header">Title</h2><p>Body</p></hl-dialog>',
  '<hl-popover>Body</hl-popover>',
  '<hl-popover popover="manual">Body</hl-popover>',
  `<hl-table>${table}</hl-table>`,
  `<hl-table density="compact" striped sticky-header>${table}</hl-table>`,
  '<hl-kbd><kbd>Ctrl</kbd></hl-kbd>',
  '<hl-kbd size="sm"><kbd>K</kbd></hl-kbd>',
  '<hl-skeleton></hl-skeleton>',
  '<hl-skeleton shape="block"></hl-skeleton>',
  '<hl-skeleton shape="circle"></hl-skeleton>',
  '<hl-skeleton style="--hl-skeleton-width:120px;--hl-skeleton-height:80px"></hl-skeleton>',
  '<hl-pagination><button disabled>Prev</button><a href="#1">1</a><a href="#2" aria-current="page">2</a><span>…</span><a href="#9">9</a><a href="#3">Next</a></hl-pagination>',
  '<hl-pagination size="sm"><a href="#1" aria-disabled="true">Prev</a><button aria-current="page">1</button><button>2</button></hl-pagination>',
];

// Page CSS beats a component's shadow styles however weak its selector is.
const pages = {
  'on a bare page': '',
  'under a page reset': '* { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid }',
  'when the page styles the controls': 'button, input, select { font: inherit } hl-card { padding: 4px } td { padding: 3px }',
};

function boxes(root: Element) {
  const origin = root.getBoundingClientRect();
  const nodes = [root];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) nodes.push(walker.currentNode as Element);
  return nodes.map((node) => {
    const range = document.createRange();
    if (node instanceof Text) range.selectNodeContents(node);
    const { x, y, width, height } = (node instanceof Text ? range : node).getBoundingClientRect();
    const name = node.nodeName.toLowerCase().replace('pre-', 'hl-');
    return width || height ? [name, x - origin.x, y - origin.y, width, height] : [name, 'not rendered'];
  });
}

function styles(root: Element) {
  return [root, ...root.querySelectorAll('*')].map((el) => {
    const style = getComputedStyle(el);
    return Object.fromEntries([...style].map((name) => [name, style.getPropertyValue(name)]));
  });
}

// hl-alert's text styles sit on wrappers in its shadow root, so before upgrade
// the host carries them instead. Only its boxes can match. The same goes for a
// closed dialog or popover, which has no boxes at all.
const snapshot = (el: Element) => ({
  boxes: boxes(el),
  styles: /-alert$/i.test(el.tagName) || !el.checkVisibility() ? [] : styles(el),
});

describe('first-paint.css', () => {
  let sheet: HTMLStyleElement;
  let host: HTMLElement;

  beforeEach(() => {
    sheet = document.head.appendChild(document.createElement('style'));
    host = document.body.appendChild(document.createElement('div'));
    host.style.cssText = 'width: 400px; line-height: 1.5';
  });
  afterEach(() => {
    sheet.remove();
    host.remove();
  });

  async function render(markup: string, pageCss = '') {
    sheet.textContent = firstPaintCss(undefinedEntries) + pageCss + pageCss.replace(/(?<!-)hl-/g, 'pre-');
    host.innerHTML = markup + markup.replace(/(<\/?)hl-/g, '$1pre-');
    const [upgraded, before] = host.children;
    await (upgraded as components.DsBtn).updateComplete;
    return { upgraded, before };
  }

  it('covers every component in a case', () => {
    for (const { tag } of firstPaintEntries(components)) {
      expect(cases.some((markup) => markup.startsWith(`<${tag}`)), tag).to.equal(true);
    }
  });

  for (const [page, css] of Object.entries(pages)) {
    for (const markup of cases) {
      it(`matches the upgraded element ${page}: ${markup}`, async () => {
        const { upgraded, before } = await render(markup, css);
        expect(snapshot(before)).to.deep.equal(snapshot(upgraded));
      });
    }
  }

  it('reserves about the right height for an alert with a header and actions', async () => {
    const { upgraded, before } = await render(
      '<hl-alert><span slot="header">Saved</span>Body<button slot="actions">Undo</button></hl-alert>',
    );
    expect(before.getBoundingClientRect().height).to.be.closeTo(upgraded.getBoundingClientRect().height, 4);
  });

  it('hides a dialog marked open, which upgrades into the top layer', async () => {
    const { upgraded, before } = await render('<hl-dialog open label="Title"><p>Body</p></hl-dialog>');
    expect((upgraded as components.DsDialog).open).to.equal(true);
    expect(before.checkVisibility()).to.equal(false);
  });

  it('fails on shadow markup it has no light-DOM equivalent for', () => {
    expect(() => firstPaintCss([{ tag: 'pre-alert', component: components.DsAlert }])).to.throw('.header');
  });
});
