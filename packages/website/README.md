<div align="center">
  <img src="../../docs/assets/logo/svg/logo-transparent.svg" alt="Layia" width="280" />
</div>

# The website of Layia

**English** | [日本語](README.ja.md)

[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/funmary-app/layia/ci.yml?branch=main)](https://github.com/funmary-app/layia/actions)
[![License](https://img.shields.io/badge/license-BSD--3--Clause%20OR%20Apache--2.0-blue)](#license)

[layia.funmary.app](https://layia.funmary.app) has the documentation of [Layia](https://github.com/funmary-app/layia), a plain-text format for building guide maps, and a [playground](https://layia.funmary.app/playground/) to try it. The playground shows the drawing, the errors, and the warnings while you write a map, and it can format the text, download the drawing, and copy a link to the map.

## Start

To run it on your computer, use these commands in the root of the repository, which needs [MoonBit](https://www.moonbitlang.com/download/) and [pnpm](https://pnpm.io):

```sh
pnpm install
pnpm run build
pnpm --filter @layia/website run dev
```

The build is in `dist/`. It is made with [Astro](https://astro.build) and [Starlight](https://starlight.astro.build), and only has static files.

## Pages

The pages are made from the documents of the repository during the build, so there is no text to edit here: the README, the specification, the RFCs, and the READMEs of the packages. `src/docs/pages.ts` decides which document becomes which page. The build stops if a document links to a file that does not exist.

## Publishing

The website is a Worker on Cloudflare without code of its own, which `cloudflare.config.ts` describes. After every change on `main`, [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) builds it with `scripts/build-website.sh` and publishes it. To publish it from your computer, sign in with `cf auth login`, build it, and run `pnpm --filter @layia/website run deploy`.

## Privacy and safety

- The playground sends the maps to no server. A content security policy, which is in `public/_headers`, stops the page from contacting other servers and from running other scripts.
- A link contains the whole text of the map in its fragment, the part after `#`, which browsers do not send to the server. Everyone who has the link can read the map.
- A link from a stranger can contain any map. The parser runs in a worker, which is replaced after ten seconds without an answer, and the drawing is in an `<img>` element, where its CSS cannot change the page.

## License

[BSD 3-Clause License](https://github.com/funmary-app/layia/blob/main/LICENSE-BSD-3-CLAUSE) or [Apache License, Version 2.0](https://github.com/funmary-app/layia/blob/main/LICENSE-APACHE), at your option.
