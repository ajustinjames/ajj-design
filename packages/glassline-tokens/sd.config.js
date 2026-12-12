import StyleDictionary from 'style-dictionary';

const decls = (tokens, rename = (n) => n) =>
  tokens.map(t => `${rename(`--${t.name}`)}:${t.$value};`).join('');

StyleDictionary.registerFormat({
  name: 'css/tailwind-theme',
  format: ({ dictionary }) => `@theme{${decls(dictionary.allTokens)}}\n`,
});

StyleDictionary.registerFormat({
  name: 'css/root-variables',
  format: ({ dictionary }) => `:root{${decls(dictionary.allTokens)}}\n`,
});

StyleDictionary.registerFormat({
  name: 'css/dark-theme',
  format: ({ dictionary }) => {
    const body = decls(dictionary.allTokens, (name) => name.replace('--gl-alias-dark-', '--gl-alias-'));
    return `@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){${body}}}[data-theme="dark"]{${body}}\n`;
  },
});

const sd = new StyleDictionary({
  source: ['tokens.json'],
  usesDtcg: true,
  platforms: {
    web: {
      prefix: 'gl',
      transformGroup: 'css',
      buildPath: 'dist/web/',
      files: [
        {
          destination: 'tokens.css',
          format: 'css/root-variables',
          filter: (token) => token.path[0] !== 'aliasDark',
        },
        {
          destination: 'tokens-theme.css',
          format: 'css/tailwind-theme',
          filter: (token) => token.path[0] !== 'aliasDark',
        },
        {
          destination: 'tokens-dark.css',
          format: 'css/dark-theme',
          filter: (token) => token.path[0] === 'aliasDark',
        },
      ],
    },
  },
});

await sd.buildAllPlatforms();
