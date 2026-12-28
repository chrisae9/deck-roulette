# Third-party notices

DeckRoulette bundles the following libraries and icons.

- [Decky Loader API (`@decky/api`)](https://github.com/SteamDeckHomebrew/loader-api) by SteamDeckHomebrew, licensed under LGPL 2.1. The license is included in `dist/third_party/decky-api/LICENSE`.
- [React Icons](https://github.com/react-icons/react-icons), copyright 2018 kamijin_fanta, licensed under MIT. The license is included in `dist/third_party/react-icons/LICENSE`.
- [Perspective dice 6 faces random](https://game-icons.net/1x1/delapouite/perspective-dice-six-faces-random.html) by Delapouite, from Game-icons.net, licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
- Cog, filter, and thumbtack from [Font Awesome Free 5](https://github.com/FortAwesome/Font-Awesome/tree/5.15.4) by Fonticons, Inc., licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The icons are distributed as React components with styling applied by DeckRoulette.

## Rebuild with a modified Decky API

The ZIP includes the Decky API source and compiled files in
`dist/third_party/decky-api/` and DeckRoulette's frontend, lockfile and
build configuration in `dist/rebuild/`. The store builder skips directories
named `src`, so both source directories are named `source` in the ZIP.

Unpack the plugin ZIP and start in the folder containing `plugin.json`.
Use Node.js 26 and pnpm 9.4.0. These commands create a separate working
copy so rebuilding leaves the original plugin untouched.

```sh
work=$(mktemp -d)
cp package.json plugin.json dist/THIRD_PARTY_NOTICES.md "$work/"
cp -R dist/rebuild/. "$work/"
cp -R dist/third_party/decky-api "$work/"
cd "$work"
mv source src
pnpm install --frozen-lockfile --package-import-method=copy
```

Edit the TypeScript in `decky-api/source/`. Then copy the edits to the
local dependency, compile the API and rebuild the plugin.

```sh
cp -R decky-api/source/. node_modules/@decky/api/src/
pnpm exec tsc --noCheck --target ES2020 --module ESNext --declaration --removeComments \
  --outDir node_modules/@decky/api/dist node_modules/@decky/api/src/index.ts
pnpm run build
```

The rebuilt frontend is in `dist/index.js`. Back up the installed plugin's
`dist/` directory before replacing it with the rebuilt directory, then
reload DeckRoulette in Decky.
