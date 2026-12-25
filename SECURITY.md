# Security Policy

## Supported version

Only the version that is live at https://www.egirerobotics.com (the `main` branch) gets security fixes.

## Reporting a vulnerability

Please do not open a public issue. Write to contact@egirerobotics.com with the subject "Security", and include:

- the page or file,
- the steps to see the problem,
- what someone could do with it.

Please test only with your own account and your own data, and give us time to fix the problem before you publish it.

## Rules for this code

- Never commit passwords, secret keys or `.env` files. Every value whose name starts with `VITE_` is visible to all visitors.
- What a person may read or change is decided by the database rules and the server functions, never by this website's code. The sign-in gate only hides pages.
- `vercel.json` holds the protection headers. A new outside service (script, video player, API) must be added to both `Content-Security-Policy` lines there, or browsers will block it.
- Check addresses that come from outside (address bar, browser storage, CRM) with `src/lib/safeUrl.js`.
- Run `npm audit` before a release.
