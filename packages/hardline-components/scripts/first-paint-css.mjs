/**
 * Turns the components' own shadow styles into light-DOM rules that apply until
 * the custom elements are defined, so a page doesn't shift when they upgrade.
 *
 * `:host` becomes the undefined element and `::slotted(x)` its child `x`. Styles
 * for elements inside a shadow root have no light-DOM equivalent, so those need
 * an entry in `wrappers`; anything unmapped throws, which fails the build when a
 * component gains internal markup this file doesn't know about.
 */

const NESTED = String.raw`((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)`;
const HOST_RE = new RegExp(String.raw`^:host(?:\(${NESTED}\))?`);
const SLOTTED_RE = new RegExp(String.raw`^\s*::slotted\(${NESTED}\)`);

/** Splits flat CSS into rules, descending into @media and skipping other at-rules. */
function parseRules(css, media = '') {
  const rules = [];
  let start = 0;
  let depth = 0;
  let open = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === '{' && depth++ === 0) open = i;
    if (css[i] === '}' && --depth === 0) {
      const prelude = css.slice(start, open).trim();
      const body = css.slice(open + 1, i).trim();
      if (prelude.startsWith('@media')) rules.push(...parseRules(body, prelude));
      else if (!prelude.startsWith('@')) {
        for (const selector of prelude.split(/,(?![^(]*\))/)) rules.push({ selector: selector.trim(), body, media });
      }
      start = i + 1;
    }
  }
  return rules;
}

/** Light-DOM targets for one shadow selector, as [selector after the host, extra declarations]. */
function lightTargets(selector, wrappers) {
  const host = HOST_RE.exec(selector);
  const rest = host ? selector.slice(host[0].length) : selector;
  const own = host?.[1] ?? '';
  const slotted = SLOTTED_RE.exec(rest);
  if (slotted) return [[`${own} > ${slotted[1].trim()}${rest.slice(slotted[0].length)}`, '']];
  if (host && /^(::(before|after))?$/.test(rest)) return [[own + rest, '']];
  if (!host && /^(\*|::?(before|after))+$/.test(rest)) return []; // blanket rule for shadow internals

  const [, wrapper, pseudo] = /^(.*?)(::[\w-]+)?$/.exec(rest);
  const targets = !host && wrappers[wrapper];
  if (!targets) throw new Error(`No light-DOM equivalent for shadow selector "${selector}"`);
  return Object.entries(targets)
    .filter(([target]) => !pseudo || !target.includes('::') || target.endsWith(pseudo))
    .map(([target, extra]) => [target.includes('::') ? target : target + (pseudo ?? ''), extra]);
}

/** Enough of CSS specificity to keep the shadow cascade's order once :where() flattens it. */
function specificity(selector) {
  const count = (re) => (selector.match(re) ?? []).length;
  return count(/\[|\.[a-z]|(?<!:):(?!:|not\b|is\b|has\b)[a-z]/gi) * 100 + count(/(^|[\s(>])[a-z]/gi);
}

/** Attributes the component reflects on upgrade, so markup that omits them still matches. */
function reflectedDefaults(component) {
  const instance = new component();
  return [...component.elementProperties]
    .filter(([name, { reflect }]) => reflect && ['string', 'number'].includes(typeof instance[name]))
    .map(([name, { attribute }]) => [typeof attribute === 'string' ? attribute : name.toLowerCase(), instance[name]]);
}

/**
 * A component's `lightStyles`, limited to its undefined element. On upgrade these
 * come from an adopted sheet, which beats `* { padding: 0 }` but loses to
 * `td { padding: 0 }`. `:not(x)` always matches and adds one type selector of
 * specificity, which gives the same result when this file loads before the page's CSS.
 */
function lightRules({ tag, component }) {
  const name = new RegExp(String.raw`(?<![\w-])[a-z]+${tag.slice(tag.indexOf('-'))}(?![\w-])`, 'g');
  return component.lightStyles.cssText
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/([^{}]+)\{/g, (_, prelude) => {
      const selector = prelude.trim();
      if (!/^:where\([\s\S]*\)$/.test(selector) || selector.search(name) < 0) {
        throw new Error(`Expected "${selector}" in lightStyles to be a :where() rule for ${tag}`);
      }
      return `${selector.replace(name, `${tag}:not(:defined)`)}:not(x) {`;
    });
}

/**
 * @param {{ tag: string, component?: any, wrappers?: Record<string, Record<string, string>>, hidden?: string }[]} entries
 *   `hidden` is for elements that render nothing until opened: it is the selector,
 *   after the tag, for which the undefined element must not render either.
 * @returns {string} Host and slotted rules in one cascade layer, then any light-DOM
 *   rules. A shadow root's styles lose to any page rule, and so must the first group,
 *   including to rules as weak as `* { padding: 0 }`.
 */
export function firstPaintCss(entries) {
  const css = entries.flatMap(({ tag, component, wrappers = {}, hidden }) => {
    if (hidden !== undefined) return `:where(${tag}:not(:defined)${hidden}) { display: none }`;
    const defaults = reflectedDefaults(component);
    const source = component.elementStyles.map((style) => style.cssText).join('\n');
    return parseRules(source.replace(/\/\*[\s\S]*?\*\//g, ''))
      .flatMap(({ selector, body, media }) =>
        lightTargets(selector, wrappers).map(([target, extra]) => ({ target, body: extra + body, media })),
      )
      .sort((a, b) => specificity(a.target) - specificity(b.target))
      .map(({ target, body, media }) => {
        const [, compound, pseudo = ''] = /^(.*?)(::[\w-]+)?$/.exec(target);
        const matched = defaults.reduce(
          (result, [name, value]) =>
            result.replace(
              new RegExp(String.raw`\[${name}=(['"]?)${value}\1\]`),
              (attribute) => `:is(${attribute}, :not([${name}]))`,
            ),
          compound,
        );
        const rule = `:where(${tag}:not(:defined)${matched})${pseudo} { ${body} }`;
        return media ? `${media} { ${rule} }` : rule;
      });
  });
  const light = entries.filter(({ component }) => component?.lightStyles).map(lightRules);
  return `@layer ${entries[0].tag.split('-')[0]}-first-paint {\n${css.join('\n')}\n}\n${light.join('\n')}\n`;
}

/**
 * hl-alert draws its header, body and actions in its own shadow markup. When the
 * header or actions slot is empty the wrapper still takes up space, so a
 * pseudo-element stands in for it. This is exact for an alert with only body text
 * and a few pixels off when those slots are filled.
 */
const ALERT_WRAPPERS = {
  '.header': {
    ' > [slot=header]': '',
    ':not(:has(> [slot=header]))::before': "content: '';",
  },
  '.body': { '': '' },
  '.actions': {
    ' > [slot=actions]': 'display: block; width: fit-content;',
    ':not(:has(> [slot=actions]))::after': "content: ''; display: block;",
  },
};

/** The components first-paint.css covers, given the package's exports. */
export const firstPaintEntries = (components) => [
  { tag: 'hl-alert', component: components.DsAlert, wrappers: ALERT_WRAPPERS },
  { tag: 'hl-btn', component: components.DsBtn },
  { tag: 'hl-card', component: components.DsCard },
  { tag: 'hl-dialog', hidden: '' },
  { tag: 'hl-error-message', component: components.DsErrorMessage },
  { tag: 'hl-helper-text', component: components.DsHelperText },
  { tag: 'hl-input', component: components.DsInput },
  { tag: 'hl-kbd', component: components.DsKbd },
  { tag: 'hl-pagination', component: components.DsPagination, wrappers: { nav: {} } },
  // With a popover attribute in the markup, the browser already hides it.
  { tag: 'hl-popover', hidden: ':not([popover])' },
  { tag: 'hl-select', component: components.DsSelect },
  { tag: 'hl-skeleton', component: components.DsSkeleton },
  { tag: 'hl-table', component: components.DsTable },
  { tag: 'hl-tag', component: components.DsTag },
];
