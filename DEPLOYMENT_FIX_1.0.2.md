# Deployment Fix 1.0.2

The previous Vercel build reached Next.js successfully but failed while loading a stale `next.config.ts` from the repository because TypeScript was not installed.

This package corrects that path by:

- using Next.js 15.5.21;
- declaring TypeScript 5.9.2;
- shipping a known `next.config.ts` so an old config at the same repository path is overwritten;
- keeping the standard `next build` and `next start` scripts;
- keeping the controlled FireTek engine/UI unchanged.

## Important repository note

The existing GitHub repository contains historical files from prior estimator versions because web uploads do not delete files that are absent from a new ZIP. A truly clean deployment should use only the files in `ROOT_MANIFEST.txt` plus any intentionally retained repository metadata.
