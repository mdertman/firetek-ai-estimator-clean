# Repository cleanup required before deploying 1.0.2

The current GitHub repository has accumulated files from the old v0.9.x app and the controlled-core preview. A normal browser upload does not delete files that are absent from a ZIP.

At minimum, these old route files conflict with the controlled-core App Router files and must not coexist:

- `app/page.tsx` (old app) conflicts with controlled `app/page.js`
- `app/layout.tsx` (old app) conflicts with controlled `app/layout.js`
- `app/api/ai-status/route.ts` (old app) conflicts with controlled `app/api/ai-status/route.js`

The cleanest deployment is a repository root containing only the files/folders listed in `ROOT_MANIFEST.txt` (plus `.gitignore` or other harmless repository metadata if desired).

Do not simply overlay this ZIP onto the mixed repository and assume old files disappear.
