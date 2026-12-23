# Developer Toolbox

[![GitHub stars](https://img.shields.io/github/stars/7id0o/developer-toolbox?style=flat)](https://github.com/7id0o/developer-toolbox/stargazers)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Tools: 41](https://img.shields.io/badge/tools-41-brightgreen.svg)](https://github.com/7id0o/developer-toolbox#tools)

A fast, private collection of 41 developer tools for the terminal. The `dtb` command runs every tool from arguments, piped stdin or files. It also has a full-screen interactive menu for terminals with mouse and keyboard control. Everything runs locally on your device: the CLI makes no network requests, and there is no backend, no account and no API key.

The repository also includes an optional browser app that uses the same tool logic. See [Browser app](#browser-app-optional).

## Tools

All 41 tools are available in the CLI (`dtb <id>`). They are grouped into 8 categories: Data, Encoding, Web, Text, Time & IDs, Numbers, Security, Design.

### Data

| id | Tool | What it does |
| --- | --- | --- |
| `json` | JSON Formatter | Format and minify JSON, validate it, show line and column for syntax errors. |
| `jsoncsv` | JSON / CSV Converter | Convert a JSON array of objects to CSV, or CSV with a header row to a JSON array. |
| `jsonstring` | JSON String Escape / Unescape | Escape text as a quoted JSON string literal, or decode a JSON string back to text. |

### Encoding

| id | Tool | What it does |
| --- | --- | --- |
| `base64` | Base64 Converter | Encode UTF-8 text to standard Base64 and decode it back. |
| `base64url` | Base64URL Converter | Encode and decode URL-safe Base64 without padding. |
| `url` | URL Encoder / Decoder | Encode and decode URL components. Rejects malformed percent sequences. |
| `hex` | Hex Encoder / Decoder | Encode UTF-8 text to hexadecimal and decode it back. |
| `binary` | Binary Encoder / Decoder | Encode UTF-8 text to 8-bit binary groups and decode it back. |
| `unicode` | Unicode Escape / Unescape | Escape non-ASCII as `\uXXXX` or `\u{...}` and decode those escapes. |
| `html` | HTML Entity Encoder / Decoder | Escape HTML-sensitive characters and decode named or numeric entities. |
| `base32` | Base32 Encoder / Decoder | Encode UTF-8 text to RFC 4648 Base32 and decode Base32 back to text. |

### Web

| id | Tool | What it does |
| --- | --- | --- |
| `urlparse` | URL Parser | Split a URL into protocol, host, port, path, query parameters and fragment. |
| `httpstatus` | HTTP Status Lookup | Explain a three-digit HTTP status code and its category. |
| `dotenv` | .env Converter | Convert `.env` files to JSON, JSON objects to `.env`, or `.env` to shell export lines. |
| `chmod` | Chmod Calculator | Convert between octal modes (`755`) and symbolic modes (`rwxr-xr-x`, including setuid, setgid and sticky bits). |
| `mime` | MIME Type Lookup | Find the MIME type for a file extension or the file extensions for a MIME type. |

### Text

| id | Tool | What it does |
| --- | --- | --- |
| `text` | Text Utilities | Character, word and line counts; uppercase, lowercase, remove duplicate lines, sort lines, trim whitespace. |
| `case` | Case Converter | camelCase, snake_case, kebab-case, PascalCase, CONSTANT_CASE, Title Case and Sentence case. |
| `slug` | Slug Generator | Lowercase URL slug with accents removed. |
| `whitespace` | Whitespace Cleaner | Collapse spaces, trim lines, remove blank lines or remove all whitespace. |
| `lorem` | Lorem Ipsum Generator | Generate placeholder paragraphs, sentences or words. |
| `diff` | Text Diff | Line-based comparison of two texts with additions and removals highlighted. |
| `markdown` | Markdown to HTML | Convert Markdown headings, lists, links, quotes, code and emphasis to safe HTML. |

### Time & IDs

| id | Tool | What it does |
| --- | --- | --- |
| `timestamp` | Timestamp Converter | Convert Unix timestamps (seconds or milliseconds) to dates and dates to timestamps. |
| `uuid` | UUID Generator | Generate 1 to 100 UUID v4 values with the platform CSPRNG. |
| `duration` | Date Duration Calculator | Exact days, hours, minutes and seconds between two dates, plus an ISO 8601 duration. |
| `cron` | Cron Expression Explainer | Explain a five-field cron expression and show its next runs in local time. |
| `dateinfo` | Date Info & Week Number | Show the weekday, ISO week number, day of year, quarter and leap year for a date. |

### Numbers

| id | Tool | What it does |
| --- | --- | --- |
| `base` | Number Base Converter | Convert integers between binary, octal, decimal and hexadecimal using BigInt. |
| `bytes` | Byte Size Converter | Convert between decimal units (KB, MB, GB, TB) and binary units (KiB, MiB, GiB, TiB). |
| `subnet` | IPv4 Subnet Calculator | Network, broadcast, netmask, wildcard, host range and host counts for an IPv4 CIDR value. |
| `roman` | Roman Numeral Converter | Convert numbers from 1 to 3999 to Roman numerals and Roman numerals back to numbers. |

### Security

| id | Tool | What it does |
| --- | --- | --- |
| `hash` | Hash Generator | SHA-256 and SHA-512 digests of text using the Web Crypto API. General-purpose hashes only, not for passwords. |
| `hmac` | HMAC Generator | HMAC-SHA-256 and HMAC-SHA-512 signatures in hex. The secret key is never stored or sent. |
| `password` | Password Generator | Cryptographically secure passwords, length 4 to 128, with selectable categories. |
| `random` | Random String Generator | Random strings for tokens, IDs and test data: length 1 to 256, 1 to 100 values, selectable categories. |
| `jwt` | JWT Decoder | Decode a JWT header, payload, signature text and expiry claims. Does **not** verify the signature. |
| `basicauth` | Basic Auth Generator | Create an HTTP Basic Authorization header from username:password, or decode one back to credentials. |

### Design

| id | Tool | What it does |
| --- | --- | --- |
| `color` | Color Converter | Convert between HEX, RGB and HSL with a live preview. |
| `contrast` | Color Contrast Checker | WCAG contrast ratio and AA/AAA results for text and background colors. |
| `aspect` | Aspect Ratio Calculator | Find the simplified ratio, decimal value and orientation from a size or ratio such as 1920x1080 or 16:9. |

## Terminal command (`dtb`)

The CLI is a single Node ESM bundle with **zero runtime dependencies**. It needs Node.js 20 or newer.

### Install

From a clone of this repository:

```bash
git clone https://github.com/7id0o/developer-toolbox.git
cd developer-toolbox
npm install
npm run build
npm install -g .
dtb --version
```

`npm install` runs `prepare`, which builds the CLI. `npm run build` also builds the web app. If you do not want a global install, run `npm run cli -- <args>` from the repository.

The package installs two command names that do the same thing: `dtb` and `developer-toolbox`. To remove it:

```bash
npm uninstall -g developer-toolbox-cli
```

The package is not published to the npm registry. Install it from the local clone only.

### Quick start

```bash
dtb list                              # show all 41 tools by category
dtb search jwt                        # find tools by name, use or keyword
dtb json format '{"a":1,"b":[true]}'  # format JSON
dtb json minify '{"a": 1}'            # minify JSON
printf 'hello' | dtb hash             # SHA-256 from stdin
dtb base64 encode 'Hello, 世界'        # UTF-8 safe Base64
dtb uuid 3                            # three UUID v4 values
dtb subnet 192.168.1.10/24            # network details
dtb contrast '#777777' '#ffffff'      # WCAG contrast report
dtb jwt "$TOKEN"                      # decode claims (no signature check)
```

Run `dtb <tool> --help` for the usage of one tool. `dtb --help` shows general help.

### Interactive menu

Run `dtb` in a terminal with no arguments to open a full-screen menu. You can use the mouse or the keyboard:

- Click a category chip or type in the search box to find a tool.
- Click a tool to open its form. Choose options, edit fields, then click **Run**, **Example**, **Reset**, **Copy** or **Back**.
- Use the mouse wheel or click `▲` / `▼` to scroll the tool list and the output panel.
- Click **Copy** to copy the output. Secret fields stay masked on screen.
- Click `? Help` or press `?` for the in-app shortcut list. Click **Quit**, press `q` or press `Ctrl+C` to close.

Keyboard shortcuts: `Tab` / `Shift+Tab` move between controls, `←` / `→` or `Space` change an option or checkbox, `Enter` opens a tool or presses a button, `Ctrl+R` or `F5` runs the current tool, and `Esc` goes back.

When focus is not in a text field, single keys also work: `R` runs, `E` loads and runs the example, `S` resets, `C` copies the output, and `B` goes back. Inside a text field these keys type text as usual; use `Ctrl+R` or `F5` to run from a field.

The menu needs raw terminal input and uses an alternate screen. When stdin or stdout is not a terminal (for example in a script or with `DTB_NO_SHELL=1 dtb`), `dtb` prints help instead of opening the menu, so scripts never wait for input.

#### Typed shell

The old line-based shell is still available as `dtb shell`:

```text
$ dtb shell
Developer Toolbox 1.1.0 shell
Type a command, for example "json format '{\"a\":1}'". Type "help" or "exit".

dtb> json minify '{"a": 1}'
{"a":1}
dtb> exit
```

Commands in the shell are the same as the normal command arguments, without the leading `dtb`. Quotes are supported.

### Input and output

Most text tools read input in this order:

1. `-f <path>` or `--file <path>`: read from a file.
2. Remaining arguments, joined with single spaces.
3. Piped stdin.

If there is no input at all, the command prints an error and exits with code `1`. Use `--` before input that starts with `-`:

```bash
dtb slug -- "-not a flag-"
dtb text upper --file notes.txt
dtb text dedupe < notes.txt
printf 'hello' | dtb base64 encode
```

Use `-o <path>` or `--output <path>` to write the result to a file instead of stdout. Errors go to stderr with a non-zero exit code.

### CLI usage by tool

| Tool | CLI usage |
| --- | --- |
| JSON Formatter | `dtb json [format\|minify] [input] [--minify] [--indent N]` |
| JSON / CSV Converter | `dtb jsoncsv <to-csv\|to-json> [input]` |
| JSON String Escape / Unescape | `dtb jsonstring <escape\|unescape> [input]` |
| Base64 Converter | `dtb base64 <encode\|decode> [input]` |
| Base64URL Converter | `dtb base64url <encode\|decode> [input]` |
| URL Encoder / Decoder | `dtb url <encode\|decode> [input]` |
| Hex Encoder / Decoder | `dtb hex <encode\|decode> [input]` |
| Binary Encoder / Decoder | `dtb binary <encode\|decode> [input]` |
| Unicode Escape / Unescape | `dtb unicode <escape\|unescape> [input]` |
| HTML Entity Encoder / Decoder | `dtb html <escape\|unescape> [input]` |
| Base32 Encoder / Decoder | `dtb base32 <encode\|decode> [input]` |
| URL Parser | `dtb urlparse <url>` |
| HTTP Status Lookup | `dtb httpstatus <code>` or `dtb httpstatus --list` |
| .env Converter | `dtb dotenv <to-json\|to-env\|to-shell> [input]` |
| Chmod Calculator | `dtb chmod <mode>` |
| MIME Type Lookup | `dtb mime <extension or MIME type>` or `dtb mime --list` |
| Text Utilities | `dtb text <stats\|upper\|lower\|dedupe\|sort\|trim> [input] [--desc]` |
| Case Converter | `dtb case <camel\|snake\|kebab\|pascal\|constant\|title\|sentence> [input]` |
| Slug Generator | `dtb slug <text>` |
| Whitespace Cleaner | `dtb whitespace <collapse\|trim\|blank\|all> [input]` |
| Lorem Ipsum Generator | `dtb lorem [count]` or `dtb lorem --paragraphs N \| --sentences N \| --words N` |
| Text Diff | `dtb diff <beforeFile> <afterFile>` or `dtb diff --a "text" --b "text"` |
| Markdown to HTML | `dtb markdown [input]` |
| Timestamp Converter | `dtb timestamp <unix timestamp or date>` |
| UUID Generator | `dtb uuid [count] [--count N]` |
| Date Duration Calculator | `dtb duration <start date> <end date>` |
| Cron Expression Explainer | `dtb cron "<expression>" [--count N]` |
| Date Info & Week Number | `dtb dateinfo <date>` |
| Number Base Converter | `dtb base <number> [--from bin\|oct\|dec\|hex] [--to bin\|oct\|dec\|hex\|all]` |
| Byte Size Converter | `dtb bytes "<size>" [--to B\|KB\|MB\|GB\|TB\|KiB\|MiB\|GiB\|TiB]` |
| IPv4 Subnet Calculator | `dtb subnet <ipv4/cidr>` |
| Roman Numeral Converter | `dtb roman <number or Roman numeral>` |
| Hash Generator | `dtb hash [sha256\|sha512] [input]` |
| HMAC Generator | `dtb hmac [message] --secret <key> [--algorithm sha256\|sha512]` |
| Password Generator | `dtb password [length] [--length N] [--no-lowercase] [--no-uppercase] [--no-numbers] [--no-symbols]` |
| Random String Generator | `dtb random [length] [--length N] [--count N] [--no-lowercase] [--no-uppercase] [--no-numbers] [--no-symbols]` |
| JWT Decoder | `dtb jwt <token>` |
| Basic Auth Generator | `dtb basicauth <encode\|decode> [input]` |
| Color Converter | `dtb color "<hex\|rgb()\|hsl()>"` |
| Color Contrast Checker | `dtb contrast "<foreground color>" "<background color>"` |
| Aspect Ratio Calculator | `dtb aspect <WxH or W:H>` |

Notes for the terminal:

- Quote dates, cron expressions and colors that contain spaces, for example `dtb duration "2024-01-01 08:00" "2024-01-02 09:30"` or `dtb contrast "rgb(0, 0, 0)" "#ffffff"`.
- Quote Base64 input that contains `+`, `/` or `=` only if your shell would interpret it. Standard single or double quotes work.
- For HMAC, pass the secret with `--secret <key>` or set the `DTB_SECRET` environment variable. A secret passed as an argument can be visible in shell history and process lists; prefer `DTB_SECRET` on shared machines.
- `dtb list --json` prints the tool list as JSON. `dtb list --category encoding` filters by category.
- Piped input is read exactly as sent, including a trailing newline. Use `printf '%s' 'hello' | dtb hash` if you do not want the newline included.

## Browser app (optional)

The repository also includes a local web app that shares the same tool logic. Every conversion is a pure TypeScript function in `src/tools/`, used by both the CLI and the web pages.

- Each tool has a direct link: `#/tool/json`, `#/tool/jwt`, `#/tool/subnet`, and so on. The tool list is in `src/tools/registry.ts`.
- The homepage has search over names, descriptions and keywords, category sections and favorites (stored locally).
- Tool pages have input and output areas, Copy, Example and Reset buttons, mode buttons where a tool has several actions, error messages with `role="alert"` and success messages.
- The theme follows the system preference until you choose dark or light. The saved theme is applied before React loads.
- The layout is responsive, keyboard accessible and respects `prefers-reduced-motion`.
- Single-mode tools share `src/tools/TransformTool.tsx` and the declarative configs in `src/tools/transformConfigs.tsx`; custom tools have their own components.

![Developer Toolbox homepage in dark theme](docs/screenshots/home-dark.png)

| JSON Formatter (light) | Homepage (mobile) |
| --- | --- |
| ![JSON Formatter in light theme](docs/screenshots/json-formatter-light.png) | ![Homepage on a mobile viewport](docs/screenshots/home-mobile.png) |

Screenshots are captured from the built web app with `scripts/capture-screenshots.mjs`.

To run it locally:

```bash
npm install
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`).

## Privacy

- The CLI runs all conversions in the local Node.js process. It makes no network requests.
- The web app runs all conversions in your browser. Inputs are never sent to a server or a third party.
- The CLI has no trackers, analytics, ads or cookies.
- The web app has no ads or cookies. It loads no analytics unless the site owner turns on the optional visit counter (see [Analytics](#analytics-optional)).
- Web storage: only your theme and your list of favorite tools, kept in `localStorage` under `devtoolbox:theme` and `devtoolbox:favorites`.
- Generated passwords, random strings, HMAC secret keys and JWT contents are not stored, logged or saved by the app. JWT decoding and HMAC signing happen locally.
- The JWT Decoder does not verify signatures. Treat decoded claims as untrusted until your own server verifies the token.
- The web app makes no network requests at runtime. It works offline after the page loads.

## Analytics (optional)

The web app can count visits with [GoatCounter](https://www.goatcounter.com/), a free and cookieless counter. It is off by default. The CLI never sends any data.

To turn it on for the GitHub Pages site:

1. Create a free account at [goatcounter.com](https://www.goatcounter.com/) and add a site. The site code is the first part of your GoatCounter URL, for example `mytoolbox` for `https://mytoolbox.goatcounter.com`.
2. In the GitHub repository, open **Settings → Secrets and variables → Actions → Variables** and add a variable named `GOATCOUNTER_CODE` with your site code.
3. Push to `main` or run the **Deploy to GitHub Pages** workflow again. The build passes the code to `src/lib/analytics.ts`, and the page loads `count.js` from GoatCounter.

For a local test, set the variable before `npm run build`:

```bash
VITE_GOATCOUNTER_CODE=mytoolbox npm run build:web
```

If the variable is not set, the build adds no analytics script and the page makes no network requests.

## Tech stack

- CLI: TypeScript entry in `src/cli/`, bundled by Vite into one Node ESM file (`dist-cli/dtb.js`), zero runtime dependencies
- Plain TypeScript tools with no runtime dependencies
- React 19 + TypeScript (strict, `noUncheckedIndexedAccess`) for the optional web app
- Vite 8
- Plain CSS with custom properties (no CSS framework)
- Vitest for unit tests
- Playwright for browser tests (Chromium)
- ESLint (flat config) with typescript-eslint
- No runtime framework for routing: the web app uses a small hash-based router

React and React DOM are development dependencies because they are bundled into the web build; installing the CLI package does not install any runtime dependencies.

## Installation and development

Requirements: Node.js 20 or newer (CI uses Node.js 22) and npm.

```bash
git clone https://github.com/7id0o/developer-toolbox.git
cd developer-toolbox
npm install
```

`npm install` runs `prepare` (`npm run build:cli`), so `dtb` is ready to try locally after install with `npm run cli -- <args>`.

| Command | Purpose |
| --- | --- |
| `npm run build:cli` | Build only the CLI bundle (`dist-cli/dtb.js`). |
| `npm run cli -- <args>` | Run the built CLI through `bin/dtb.js` (for example `npm run cli -- uuid 2`). |
| `npm run dev` | Start the Vite dev server for the web app. |
| `npm run build` | Typecheck, build the web app into `dist/`, then build the CLI into `dist-cli/`. |
| `npm run build:web` | Typecheck and build only the web app. |
| `npm run preview` | Serve the production web build locally. |
| `npm run typecheck` | Run `tsc --noEmit`. |
| `npm run lint` | Run ESLint on the repository. |
| `npm test` | Run Vitest unit tests. |
| `npm run test:watch` | Run unit tests in watch mode. |
| `npm run test:e2e` | Build, serve with `vite preview` on port 4173 and run Playwright tests. |
| `npm run verify` | Typecheck, lint, unit tests and full build in one command. |

## Adding a new tool to both surfaces

1. Add pure logic in `src/tools/<name>.ts` and unit tests in `tests/unit/`.
2. Add the UI and register it in `src/tools/registry.ts`.
3. Add a catalog entry in `src/cli/catalog.ts` and a handler in `src/cli/run.ts`.
4. Add CLI tests in `tests/unit/cli.test.ts`. The test checks that the CLI catalog and the web registry have the same tool ids and names in the same order.

## Testing

```bash
npm test
```

Unit tests cover every transformation function: valid input, invalid input, empty input, Unicode, boundary cases and known expected results (for example SHA-256 of `"hello"`, RFC 4231 HMAC test vectors, timestamp `1700000000`, subnet ranges and cron next-run calculations). They also run the CLI in-process for all 41 tools, including files, stdin, output files, errors, the interactive tokenizer and the interactive shell loop. The interactive menu tests cover display helpers, terminal input parsing (keys, mouse and paste), every tool form example, mouse and keyboard flows, copy and error states, and terminal cleanup with fake streams. There are currently 41 unit test files with 279 tests, including the check that the web and CLI catalogs stay in sync.

Browser tests use Playwright with Chromium. Install the browser once:

```bash
npx playwright install chromium
npx playwright test
```

The 29 browser tests cover homepage navigation, search, direct links, every tool page rendering, JSON formatting and copying, theme and favorites persistence, mobile layout without horizontal overflow, and the main interactions of the old and new tools.

Both suites run in GitHub Actions on every push and pull request (`.github/workflows/ci.yml`). The verify job also runs a short CLI smoke test after the build.

## Project structure

```text
.
├── .github/workflows/       CI and GitHub Pages deployment
├── bin/dtb.js               Small launcher used by the npm bin entries
├── docs/screenshots/        Real screenshots used in this README
├── scripts/                 Screenshot capture helper
├── src/
│   ├── cli/
│   │   ├── catalog.ts       CLI tool list, keywords and usage text (no React imports)
│   │   ├── main.ts          Node entry: stdin, TTY detection, exit code
│   │   ├── run.ts           Argument parser, tool handlers and help/list/search
│   │   ├── shell.ts         Old typed shell and quote-aware line splitter
│   │   └── tui/             Full-screen menu: app, forms, input parser, render helpers, terminal runner
│   ├── components/          Shared UI: CopyButton, Message, TextArea, ToolCard, ToolHeader, ThemeToggle
│   ├── lib/                 Small helpers: clipboard, router, theme, favorites, storage, errors
│   ├── pages/               HomePage and ToolPage
│   ├── styles/              index.css (theme variables and layout)
│   ├── tools/               Pure logic modules, UI components, registry.ts, TransformTool.tsx, transformConfigs.tsx
│   ├── App.tsx              Layout, routing, theme and favorites wiring
│   └── main.tsx             Web entry point
├── tests/
│   ├── unit/                Vitest tests for logic and CLI
│   └── e2e/                 Playwright browser tests
├── index.html               Web entry HTML (also applies the saved theme before React loads)
├── vite.config.ts           Web and Vitest config
├── vite.cli.config.ts       CLI bundle config
├── playwright.config.ts
└── package.json             Web app, CLI bin entries and scripts
```

Pure logic lives in `src/tools/<tool>.ts` and is separate from the React components (`src/tools/<Tool>Tool.tsx` or the shared `TransformTool`). `src/tools/registry.ts` holds the web tool list: id, name, category, keywords and component. `src/cli/catalog.ts` holds the same list for the CLI without React imports.

## Deployment (web app)

The production build is fully static. Vite uses `base: './'` (relative paths), so the app works at a domain root or under a sub-path such as `https://<user>.github.io/developer-toolbox/` without base-path changes.

### GitHub Pages

1. Push the repository to GitHub with `main` as the default branch.
2. Open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. The included workflow `.github/workflows/deploy.yml` builds the app on every push to `main` and deploys `dist/` with the official Pages actions.
4. The site is published at `https://<user>.github.io/<repo>/`.

Routing notes:

- Routes use the URL hash (`#/`, `#/tool/json`). The server always serves `index.html`, so no 404 fallback or rewrite rule is needed.
- Relative asset paths mean no 404s for assets under the repository sub-path.
- If you prefer branch-based Pages hosting, run `npm run build` and publish the `dist/` folder (for example to a `gh-pages` branch). No other changes are needed.

The same `dist/` folder works on any static host (Netlify, Cloudflare Pages, Vercel, S3, nginx). The CLI is distributed from the repository source (`npm install -g .`); it is not published to npm.

## Limits and notes

- **JSON String Escape / Unescape** escapes text into one quoted JSON string literal, or decodes a JSON string literal or raw escapes such as `\n`. Invalid JSON literals are rejected.
- **Base32 Encoder / Decoder** uses RFC 4648 Base32 with `=` padding and UTF-8 text. Decoding accepts lowercase, spaces and missing padding, and rejects invalid characters, bad padding and invalid UTF-8.
- **MIME Type Lookup** covers about 55 common file extensions and MIME types. It finds by extension, file name or MIME value; `dtb mime --list` shows every entry.
- **Markdown to HTML** supports headings, paragraphs, bold, italic, strikethrough, inline code, fenced code blocks, ordered and unordered lists, blockquotes, horizontal rules and links. Raw HTML is escaped. Links allow `http`, `https` and `mailto`; other link targets become `#`. It is not a full CommonMark implementation.
- **JSON Formatter** rejects input over 5,000,000 characters.
- **Base64 Converter** and **Base64URL Converter** accept up to 10,000,000 characters. Standard Base64 uses `+` and `/`; Base64URL uses `-` and `_` and no padding.
- **Hash Generator** and **HMAC Generator** need the Web Crypto API. Hashes are for checksums and data integrity, not password storage. HMAC uses SHA-256 or SHA-512 only.
- **Text Diff** uses an exact line-based LCS comparison. Inputs that would need more than about 4,000,000 comparison cells are rejected with a clear message (roughly 2,000 lines per side).
- **Timestamp Converter** treats numeric values with an absolute value below 100,000,000,000 as seconds and larger values as milliseconds. This is shown in the result.
- **Date Duration Calculator** uses fixed units (1 day = 24 hours, 1 hour = 60 minutes) and does not adjust for daylight saving changes. Dates without a time zone are read by JavaScript's `Date` parser, like a local time in ISO date-time strings and UTC for date-only ISO strings.
- **Cron Expression Explainer** supports standard five-field cron (`minute hour day-of-month month day-of-week`), including lists, ranges, steps and JAN–DEC / SUN–SAT names. It does not support six-field cron with seconds, `@reboot`-style macros or implementation-specific extensions. When both day-of-month and day-of-week are restricted (neither starts with `*`), a day matches if either field matches, as in Vixie cron. Next runs are shown in local time and searched up to five years ahead. Impossible dates such as 31 February report an error.
- **.env Converter** supports `KEY=value`, `export KEY=value`, comments, single-line quoted values, quoted escapes and simple inline comments. It does not expand variables, interpolate values or parse quoted values that span several lines.
- **JSON / CSV Converter**: JSON input must be an array of objects; nested values in CSV cells are written as JSON text, and missing cells become empty strings. CSV input needs a header row and unique, non-empty column names; every value in the resulting JSON is a string. Types are not guessed.
- **Date Info & Week Number** reads ISO dates and date-time strings in UTC. It does not accept Unix timestamps (use the Timestamp Converter for those). ISO week numbers follow ISO 8601 week-year rules.
- **Roman Numeral Converter** accepts numbers from 1 to 3999 and standard Roman numerals up to `MMMCMXCIX`. It writes canonical subtractive numerals and rejects forms such as `IIII` or `IC`.
- **Basic Auth Generator** builds `Authorization: Basic <Base64 of username:password>` or decodes a header, Basic value or Base64 token back to the username and password. Basic Auth is only Base64 text, not encryption; use HTTPS and do not share generated headers.
- **Aspect Ratio Calculator** simplifies sizes such as `1920x1080` and ratios such as `16:9` with the greatest common divisor. It accepts positive integers or decimals with at most 6 decimal places, and reports the decimal value and orientation.
- **Number Base Converter** uses BigInt, so values above 2^53 are exact. Input with a `0b`, `0o` or `0x` prefix selects that base automatically; underscores are allowed.
- **Byte Size Converter** uses powers of 1000 for KB/MB/GB/TB and powers of 1024 for KiB/MiB/GiB/TiB. It does not accept negative sizes.
- **IPv4 Subnet Calculator** supports IPv4 only. `/31` uses the RFC 3021 two-host rule and `/32` is a single host.
- **Chmod Calculator** accepts 3 or 4 octal digits or a 9-character symbolic mode (optionally with a leading `-`, `d` or `l`). It does not evaluate chmod expressions such as `u+x`.
- **JWT Decoder** decodes header and payload only and reports `exp` / `iat` when present. It does not verify signatures or check `nbf`, `aud` or `iss`.
- **HMAC Generator**: in the web app the secret stays in the page memory. In the CLI it is read from `--secret` or `DTB_SECRET`; arguments can be visible in shell history and process lists.
- **Lorem Ipsum Generator** limits: 1–20 paragraphs, 1–50 sentences, 1–200 words. It is deterministic for a given unit and count.
- **UUID Generator** creates 1–100 UUID v4 values; **Password Generator** uses lengths 4–128; **Random String Generator** uses lengths 1–256 and counts 1–100 with at most 100 values per call.
- **Random String Generator** and **Password Generator** guarantee at least one character from every selected category when the length allows it; they throw a clear error when no category is selected.
- **URL Parser** requires an absolute URL with a scheme, such as `https://example.com/path`. It shows decoded query parameters and preserves duplicate keys.
- **Color Contrast Checker** uses the WCAG 2.x relative-luminance formula for sRGB colors. Ratios are rounded to two decimals for display; pass/fail checks use the unrounded value.
- **Text Utilities** and **Whitespace Cleaner**: each transform applies to the input text and replaces the output. Live counts always match the input in Text Utilities.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Support

If Developer Toolbox saves you time, star the repository and share it with other developers.

## License

MIT. See [LICENSE](LICENSE).
