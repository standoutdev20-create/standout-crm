# StandoutDev Lead Manager

The editable React app lives here. The production build is already copied to the Desktop standout-website project under public/leads. The two website changes are also saved in website.patch for recovery on a clean copy of the same website. They add Next.js rewrites for direct URL loads, a legacy shortcut at /leads, response headers and an optional active lead filter. Keep the app assets under /leads/. The manifest scope includes the site root so both /login and /dashboard open in standalone mode. The worker registers only for /login, /dashboard and /leads/.

## Routes and source

| URL | Page |
| --- | --- |
| /login | LoginPage |
| /dashboard | DashboardPage |
| /dashboard/leads | LeadsPage |
| /dashboard/follow-ups | LeadsPage in follow-up mode |
| /dashboard/profile | ProfilePage |

The entry point mounts React Router. `src/App.jsx` guards routes and restores requested dashboard URLs after sign-in. `src/DashboardLayout.jsx` handles shared navigation and refresh. The CRM server enforces access. Use `src/pages` for screen changes, `src/components` for shared controls, `src/leads` for lead cards and editing, and `src/lib` for session state, API calls and formatting. The shared request hook lives in `src/hooks`. The lead editor is a modal so users keep their current list and filters.

## Release

Deploy the updated website including public/leads, next.config.js and app/api/mobile/leads/route.js together through the existing Next.js HTTPS deployment. Keep the existing MONGO_URL, DB_NAME and SESSION_SECRET on the server. No database migration or mobile app store account is required. Visit /login to sign in. Use a test employee and customer to verify admin assignments, permissions and follow-up changes against staging before rollout.

In Chrome on Android tap Install app or select Add to Home screen from the menu. On iPhone open in Safari and choose Share → Add to Home Screen → Add. Installation help is available on sign-in and in Profile. An internet connection is needed for CRM data. The service worker caches only the offline message. Follow-ups are shown in the app, without background push notifications.

## Development

Use Node 22.12+ and npm ci. Run npm run dev here and open /login on the printed Vite origin. Both development and deployment use the live https://standoutdev.com/api/mobile/ CRM. Development forwards requests through Vite to support authenticated PATCH requests. Production should be served from https://standoutdev.com/login. Changes made through the preview affect live data. The web client stores the existing mobile bearer token in local storage until sign-out or expiry. Use a trusted website origin and sign out on shared devices.

Run npm test (includes a production build) for Chrome tests using mocked CRM responses. The screenshots in previews use sample data. Run npm run sync to rebuild and copy into the Desktop website, or set STANDOUT_SITE to its absolute path. The sync script preserves older assets. Keep this source directory and package-lock.json backed up separately from the deployed files.

## Mobile display

The installed name is Standout. The manifest includes regular icons and an Android maskable icon from the original APK. iOS uses the dedicated 180px touch icon. If an existing home-screen shortcut still shows an older icon, remove that shortcut and add it again after deployment.

The interface follows browser text preferences and supports Apple Dynamic Type where available. The test suite checks icon dimensions and screen overflow across 320–844px layouts with simulated root font sizes from 14px to 32px. On devices, check installation over HTTPS and test default and enlarged text, landscape rotation, keyboard entry and bottom safe-area spacing.

## Docker

The image builds the app with `VITE_CRM_PROXY=1` and serves it with nginx on port 8080. nginx forwards `/api/mobile/` to https://standoutdev.com, so the browser stays on one origin and the PATCH and Authorization requests avoid the CORS preflight limit. The container holds no secrets.

```sh
docker compose up -d --build   # http://127.0.0.1:8080/login
```

On an external drive, macOS `._*` sidecar files can make `docker build .` fail with "failed to xattr". Build from a tar stream instead: `COPYFILE_DISABLE=1 tar --no-xattrs --no-mac-metadata --exclude="._*" --exclude=./node_modules --exclude=./.git --exclude=./dist -cf - . | docker build -t standout-crm -f Dockerfile -`. The image also has the `/leads/` and `/login` routes from vite.config.js, and `/healthz` for health checks.
