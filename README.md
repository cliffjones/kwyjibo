# Kwyjibo

Kwyjibo is a customizable system for quizzes, flashcards, to-do lists, and activity tracking.

## Architecture

- [src/main.tsx](./src/main.tsx) starts React and the router. [RouterApp](./src/router-app.tsx) loads route data and creates the store for [App](./src/app.tsx).
- [src/features](./src/features) contains app-specific features. [src/ui](./src/ui) contains reusable interface components.
- [src/store](./src/store) contains Redux actions, reducers, selectors, and persistence helpers. Shared app-domain types live in [src/types.ts](./src/types.ts).
- `helpers` directories contain domain-specific functions owned by their feature, UI component, or store. [src/helpers](./src/helpers) is for App and RouterApp logic, including data loading and parsing.
- [src/utils](./src/utils) contains project-independent, generally pure functions. A clock-dependent utility is an exception: `countDaysSince` uses the current time when no end time is supplied.
- [src/style](./src/style) contains shared styling. Tests live alongside the modules they exercise.

Run `npm run dev` for local development, `npm test` for tests, and `npm run lint` for linting and test type-checking.

## Deploying to Apache

Set the `homepage` field in `package.json` to the public URL where the app will be hosted. Vite uses its pathname as the build base, including when the app is hosted in a subdirectory.

Run `npm run build`, then upload the contents of `dist/` to the matching Apache directory. The build generates an `.htaccess` file that serves existing files directly and falls back to `metadata.php` for navigation paths, including paths that match directory names. Within `data/`, only existing public `.k` files at the root or in a namespace folder are served. Missing public `.k` files return an empty 204 response, and directory listings and other files are denied. Apache must have `mod_rewrite` enabled and allow `Options` and rewrite overrides for that directory.

The build also emits `metadata-map.json` and copies `metadata.php`. The metadata map combines title and section-heading configuration from public `data/*.k` files and `private/data/*.k` files while excluding dot-prefixed files. Deploy both generated files beside `index.html`, run this entry point with PHP 8.1 or newer, and allow `metadata.php` to read `index.html` and `metadata-map.json`. The generated `.htaccess` sends navigation requests to the PHP file, which injects `<title>` and `og:title` before returning the SPA shell. Existing application assets and data files continue to be served directly. After uploading, request several representative routes with `curl -fsSL <site>/k/<path>` and verify the initial HTML contains the expected title. Social platforms may keep an older preview cached until their debugging or cache-busting tool is used.

Rebuild and redeploy after changing either data directory or the source code. The map contains only selected configuration strings, not deck contents, but it does include configured titles and translated section headings from `private/data`. Unknown paths use `Kwyjibo: <path>` as their fallback title. Private deck contents and their token checks are still handled by `private.php`.

Kwyjibo can be installed from a supported browser's install or add-to-home-screen menu when served over HTTPS. Its manifest, service worker, and icons use the configured deployment base, so the installed app remains scoped to that path. Normal browser use is unchanged.

After an online visit completes the service worker installation, the app shell and previously loaded decks are available offline, subject to browser storage availability. Missing uncached decks are treated as empty, and custom card data still works. Public and remote deck responses marked `Cache-Control: no-store` are not cached. Embedded external media may still require a connection. Online responses take precedence and remove cached decks when they are no longer available. Private deck contents are stored on the device for offline use, despite the endpoint's `no-store` header. They can remain accessible offline after access is revoked on the server. Reconnecting and checking the segment clears its offline deck cache if access has been revoked, but existing saved sessions can still contain previously loaded cards. Clearing the browser's site data removes both.

The optional `data/index.k` loads first on every route. Later files can override its settings. The root route loads `data/home.k`. A route like `/es` loads `data/es/index.k` and `data/es/home.k`, while `/es:help` loads `data/es/index.k` and `data/es/help.k` instead of the namespace home. Ordinary root files, such as `data/help.k`, remain available at `/help`. Adding deck files does not require updating the web app manifest.

The `h` route segment opens help without changing the loaded deck. Closing help removes every `h` segment. It is reserved for help rather than a data filename. Opening help or the mosaic replaces any existing help or mosaic route segments. If a URL contains both, the last section wins.

Private `.k` files have a leading dot in the filename, not the namespace folder: for example, `data/.help.k` or `data/es/.help.k`. To enable token-based loading, configure a strong `SALT` environment variable for the PHP process serving `private.php`. A token is the SHA-256 digest of a URL path segment concatenated with that salt, encoded as Base64URL (`/` becomes `_`, `+` becomes `-`). The final `=` padding may be kept or omitted. Add a token using a colon-prefixed route segment, such as `/:TOKEN/help`. The token is stored and removed from the URL, while `help` selects the deck. If a token matches a segment, the PHP endpoint returns contents of matching dot-prefixed files for that segment. Otherwise, the app loads the normal public files. Apache denies direct requests for dot-prefixed files in `data/`. The salt itself is never sent to the browser. If PHP or the environment variable is unavailable, the app logs the private-file lookup error and continues loading public files.
