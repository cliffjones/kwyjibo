# Kwyjibo

Kwyjibo is a customizable system for quizzes, flashcards, to-do lists, and activity tracking.

## Architecture

- [src/main.tsx](./src/main.tsx) starts React and the router; [RouterApp](./src/router-app.tsx) loads route data and creates the store for [App](./src/app.tsx).
- [src/features](./src/features) contains app-specific features; [src/ui](./src/ui) contains reusable interface components.
- [src/store](./src/store) contains Redux actions, reducers, selectors, and persistence helpers. Shared app-domain types live in [src/types.ts](./src/types.ts).
- `helpers` directories contain domain-specific functions owned by their feature, UI component, or store. [src/helpers](./src/helpers) is for App and RouterApp logic, including data loading and parsing.
- [src/utils](./src/utils) contains project-independent, generally pure functions. A clock-dependent utility is an exception: `countDaysSince` uses the current time when no end time is supplied.
- [src/style](./src/style) contains shared styling. Tests live alongside the modules they exercise.

Run `npm run dev` for local development, `npm test` for tests, and `npm run lint` for linting and test type-checking.

## Deploying to Apache

Set the `homepage` field in `package.json` to the public URL where the app will be hosted. Vite uses its pathname as the build base, including when the app is hosted in a subdirectory.

Run `npm run build`, then upload the contents of `dist/` to the matching Apache directory. The build generates an `.htaccess` file that serves existing files directly and falls back to `index.html` for other paths, including paths that match directory names. Within `data/`, only existing `.k` files are served; directory listings and other files are denied. Add a `.k` file to the server's `data/` directory and use its filename without the extension in the app route to load it; no manifest update is needed. Apache must have `mod_rewrite` enabled and allow `Options` and rewrite overrides for that directory.

Private `.k` files can be stored with a leading dot in their filename. To enable token-based loading, configure a strong `SALT` environment variable for the PHP process serving `private.php`. A token is the SHA-256 digest of a URL path segment concatenated with that salt, encoded as Base64URL (`/` becomes `_`, `+` becomes `-`); the final `=` padding may be kept or omitted. If a token matches a segment, the PHP endpoint returns contents of matching dot-prefixed files for that segment; otherwise the app loads the normal public files. Apache denies direct requests for dot-prefixed files in `data/`. The salt itself is never sent to the browser. If PHP or the environment variable is unavailable, the app logs the private-file lookup error and continues loading public files.
