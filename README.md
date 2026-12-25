# AIResume

AIResume runs the dashboard, three-pane editor, authentication, document APIs and PDF export in one Next.js app. The browser renders edits locally. MongoDB stores accounts, sessions, resumes, tags, history and sharing permissions.

## Local setup

Use Node 22.13+ or Node 24, the pnpm version in package.json, a MongoDB replica set (Atlas works), and a local Chrome installation or a trusted Chromium WebSocket endpoint.

```sh
pnpm install --frozen-lockfile
pnpm init:local
```

To initialize from an Atlas credentials file, use `pnpm init:local "/absolute/path/to/atlas.env"` in place of the second command. The script reads MONGODB_URI and creates apps/web/.env.local with a fresh auth secret and owner-only permissions. It refuses to overwrite an existing file. Keep the credentials file outside the repository.

Set MONGODB_URI and MONGODB_DB in apps/web/.env.local. The database defaults to airesume. Allow the app's network address in Atlas. Transactions support manual versions, automatic snapshots, permanent deletion and sharing.

Create a Google OAuth web client and register `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI. Download the web client JSON outside the repo. After local initialization, run `pnpm init:local --google "/absolute/path/to/client_secret.json"` to populate GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. Restart Next.js after changing the file.

```sh
pnpm db:setup
pnpm dev
```

Open [AIResume](http://localhost:3000/sign-in). Run `pnpm db:setup` once per new database before accepting traffic. It creates indexes for accounts, sessions, ownership, history, tags, sharing and the five-active-resume quota.

## Editing and export

The browser saves the title, template, content and configuration together after a 1.5-second pause. Autosave compares the last server timestamp with the stored document in an atomic update. A conflicting edit opens the editor's resolution bar.

Download PDF flushes edits and sends the resulting timestamp. Next.js checks the session, owner and revision, then prints the same HTML as the preview. The server returns PDF bytes directly. The export route accepts two simultaneous jobs per process and one per user within that process. A busy renderer returns HTTP 429.

Local export discovers Chrome on macOS and common Linux paths. Set CHROME_EXECUTABLE_PATH for another location. For managed Chromium, set CHROME_WS_ENDPOINT to a private browser WebSocket URL. That service will receive the rendered resume including personal details. Keep the endpoint server-side.

## Verification and deployment

Run `pnpm test`, `pnpm typecheck`, `pnpm build`, then `pnpm start`. Use a stable BETTER_AUTH_SECRET, set BETTER_AUTH_URL and NEXT_PUBLIC_APP_URL to the deployed origin, and register the corresponding Google callback. Run the web app in the same region as Atlas.

The active workspace includes apps/web and local modules under packages. [retarded/](retarded/) holds the retired worker, SQL schema, storage drivers, deployment scripts and previous plans. See [TODO.md](TODO.md) for verification and cutover status.
