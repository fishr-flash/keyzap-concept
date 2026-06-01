# Repository Guidelines

## Project Structure & Module Organization
The app is a Vite + React TypeScript prototype. Interactive UI lives in `src/App.tsx`, entry wiring and hydration in `src/main.tsx`, shared styling in `src/styles.css`. Built artifacts are emitted to `dist/`. `typing_mechanic_prototype.jsx` keeps an earlier experiment; treat it as reference-only. `vite.config.ts` stores build-time tweaks, and `index.html` bootstraps the single-page application.

## Build, Test, and Development Commands
- `npm install` installs dependencies defined in `package.json`.
- `npm run dev` starts the Vite dev server at `http://localhost:5173` with HMR.
- `npm run build` produces the production bundle in `dist/`.
- `npm run preview` serves the build locally for smoke-testing prior to deploy.

## Coding Style & Naming Conventions
Use TypeScript and React functional components. Match the repository’s two-space indentation, single quotes, and trailing comma defaults as seen in `src/App.tsx`. Prefer React hooks and derived helpers over class components. Name components and hooks in PascalCase, utility functions in camelCase. Keep strings and copy inline in English unless gameplay copy demands otherwise.

## Testing Guidelines
Automated testing is not yet configured; rely on manual verification in the dev server. When adding tests, adopt `vitest` with files named `*.test.ts(x)` colocated near the implementation. Update `package.json` with a `test` script (for example, `vitest run`) and ensure new features include coverage for win/lose paths and keyboard handling edge cases.

## Commit & Pull Request Guidelines
A Git history is not bundled with this snapshot, so follow Conventional Commits (`feat`, `fix`, `chore`) to aid change tracking. Scope commit messages to one logical change and describe the user-facing impact in the body if needed. PRs should include a concise summary, screenshots or short clips for UI changes, and links to any planning docs. Call out manual test steps run (`npm run dev`, `npm run preview`) so reviewers can reproduce outcomes quickly.
