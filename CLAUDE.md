# CLAUDE.md - project context

Read this first. It replaces re-reading the whole repo at session start. Design decisions and their reasons are in `REVIEW-NOTES.md`.

## What this is

Playwright Test + TypeScript + Page Object Model automation for the DemoQA practice form: https://demoqa.com/automation-practice-form. Two tests in one spec: TC01 happy path (fill all, submit, verify confirmation table), TC02 negative path (Mobile Number left empty, native validation blocks submit, no success modal).

## Layout

All project code is under `src/`. Tool configuration stays at the project root, because each tool looks for its config in the folder it is started from: `playwright.config.ts`, `eslint.config.mjs`, `tsconfig.json`, `.prettierrc.json`, `package.json`.

- `src/pages/practice-form.page.ts`: locators, user actions, `resultValue(label)`. No assertions. Everything is public except the `page` handle, so a test can use any locator or action without this file changing.
- `src/tests/practice-form.spec.ts`: TC01 and TC02, all `expect` calls. No tags, annotations, `test.step`, or smoke/regression folders (tried and removed on request).
- `src/fixtures/index.ts`: `test` (extends base with `practiceForm`, blocks ad hosts) and re-exported `expect`. Specs import from here.
- `src/test-data/types.ts`: `PracticeFormData`, `DateOfBirth`, `ConfirmationRow`, `Gender`, `Hobby`, `Month` (union types, not enums; `Month` is the English name, e.g. `'December'`). Every field is `readonly`, because one base object is shared by all tests.
- `src/test-data/practice-form.data.ts`: `buildFormData(overrides)` factory, `expectedConfirmationRows(data)` (expected values live with the data, not in the page object), and the expected constants `SUCCESS_MODAL_TITLE`, `ERROR_MESSAGE`, `INVALID_BORDER_COLOR`.
- There is no `utils/` folder: every helper had one caller, so it lives next to that caller. Add `src/utils/` back only for a generic helper with two or more callers that knows nothing about this project's pages or data.
- Tooling: ESLint flat config (`eslint.config.mjs`, ESLint 10 has no `.eslintrc` support), Prettier (`.prettierrc.json`).
- `src/test-assets/profile.png`: file for the Picture upload.
- `playwright.config.ts`: single `chromium` project, `baseURL` demoqa.com, retries 2 on CI, trace `on-first-retry`.
- `tsconfig.json`: `module` and `moduleResolution` are `Node16`. Do not use `Node`/`node10`: VS Code ships TypeScript 6, which flags it as deprecated. `noUncheckedIndexedAccess` is on.
- `REVIEW-NOTES.md`: current design decisions and open review items.

## Commands

- `npm test` / `npm run test:headed` / `npm run test:ui` / `npm run report`
- `npm run check` runs `typecheck`, `lint` and `format:check`. Also available one by one.

## Environment (important)

- Node 22.15+ required. Network intercepts HTTPS, so run Playwright and npm with `NODE_OPTIONS=--use-system-ca` (PowerShell: `$env:NODE_OPTIONS = "--use-system-ca"`; Git Bash: `export NODE_OPTIONS=--use-system-ca`). Without it, `playwright install` and `npm install` fail with `UNABLE_TO_GET_ISSUER_CERT_LOCALLY`.
- Installed browser: Chromium 161 (`chromium-1260`) for Playwright 1.66.1. After any Playwright version bump, run `npx playwright install chromium`.
- `@types/node` is `^22` to match `engines` (Node 22.15+); keep them in step.
- Windows, shell is Git Bash or PowerShell. Python is not installed. Project is not a git repo.

## Code standards

Sources: [clean-code-typescript](https://github.com/labs42io/clean-code-typescript) and the ECC [coding-standards](https://github.com/affaan-m/ECC/tree/main/skills/coding-standards) skill. Only what applies here is kept; read the sources for the rest, do not copy them into the repo.

Enforced by tooling, so do not re-argue it: `eslint.config.mjs` (floating promises, `import type`, return types, `prefer-readonly`, at most 3 parameters, 50 lines per function, nesting depth 4, no parameter reassignment, `===`, no `console`, kebab-case file names, UPPER_SNAKE_CASE module constants). `@typescript-eslint/no-deprecated` is a warning: fix it in the same change, it does not fail the run.

Judgement rules (a reviewer applies these, no linter can):

- Names say what a thing is or does. Functions are verb + noun. A locator is named element + kind (`submitButton`).
- A function does one thing at one level of abstraction. Return early instead of nesting.
- No magic values. An expected value gets a name in `src/test-data/practice-form.data.ts`, never inline in a spec.
- Data is immutable: new fields are `readonly`, and a value from `buildFormData()` is never mutated.
- No assertions in the page object, no conditionals in a test.
- No abstraction before its second caller (YAGNI). A helper sits next to its only caller until a second one appears.
- Comments explain why, not what.
- A deprecated API or package is replaced when found. Check `npm outdated` and `npm audit` before a release.

Deliberately not followed from the sources, and why:

- Enums (clean-code-typescript): union types instead, by decision of the owner.
- `// Arrange // Act // Assert` comments and JSDoc on every public method (ECC): the project keeps comments few.
- `Promise.all` for independent awaits (ECC): form actions are ordered (city after state, calendar closes before the next click).
- `data-testid` locators and `waitForLoadState('networkidle')` (ECC e2e examples): DemoQA has no test ids, and `networkidle` is flaky on a page with ads.

## Conventions

- Locators: prefer `getByRole`, `getByLabel`, `getByPlaceholder`. CSS only for react-select (`#subjectsInput`, `#state`, `#city`) and react-datepicker (`.react-datepicker*`).
- Web-first assertions (`toHaveText`, `toBeVisible`, `toHaveJSProperty`, `toHaveClass`). No `waitForTimeout`, no fixed sleeps, no `networkidle`.
- A missing field is expressed as `{ ...buildFormData(), mobileNumber: undefined }`. `fillForm(Partial<PracticeFormData>)` skips a field only when it is `undefined`, so an empty string is still filled. `PracticeFormData.mobileNumber` stays required so the happy path is typed as complete. Do not pass `undefined` through `buildFormData(overrides)`: its return type would claim the field is a string.
- Class names are PascalCase.
- Run `npm run check` before finishing a change.
- If Chromium crashes under parallel load (`Target crashed`), use `--workers=2`.
- Each test gets a fresh page through the fixture.

## Known facts about the target site

- Date of birth: text input opens a calendar popup; it must be picked via month/year selects and a day. It stays open until a day is clicked and blocks clicks on other fields if left open. The month select is matched by label, so the `Month` type must keep the site's exact wording.
- Result table shows the date as `15 December,1990` (no space after the comma).
- Subjects: react-select. Fill then `Enter`.
- Gender and hobbies: `input` controls with labels. Use `check()` by label.
- Submit handler calls `preventDefault`, so after an empty-required submit the browser does NOT move focus to the invalid field. Assert `validationMessage` (Chromium English text) and the red border of the field (`toHaveCSS`, retried because the border fades in) instead. The native bubble is drawn by the browser outside the DOM, so no locator or screenshot can see it.
- Confirmation modal is `role=dialog`; the result is a table. Read a value with `resultValue(label)` (the cell next to the label cell) so a failure shows Expected/Received.
- Third-party ads can overlay clicks; the fixture aborts requests to known ad hosts (`AD_HOSTS`). Confirmed against real traffic (2026-12-20, see `REVIEW-NOTES.md` 4.3): blocking the two Google Publisher Tag bootstrap scripts stops the whole ad pipeline, including exchanges not listed in `AD_HOSTS`.

## Current state

- `npm run check`: clean. `npm test`: 2 passed. `npm install` reported 0 vulnerabilities.
- One test run right after upgrading Playwright and installing the new browser failed 2/2 and its error was not captured; four later runs (one with `--workers=1`, three with the default) all passed. Treat a first run after a browser install as suspect and rerun.
- Not yet verified: CI behaviour, Firefox/WebKit (only Chromium is configured).
- Newer majors exist for `typescript` (7.x) and `@types/node` (26.x). Not adopted: `@types/node` follows the Node 22 engine, and typescript-eslint support for TypeScript 7 is unchecked.

## Open decisions (see REVIEW-NOTES.md section 5)

- Keep `trace: 'on-first-retry'` or revert to `retain-on-failure` for local debugging.
- Add Firefox/WebKit projects or not. If yes, revisit the `ERROR_MESSAGE` assertion.

## Working rules for this repo

- Don't commit unless asked. Don't put personal data or credentials in files.
- When changing behaviour, update `REVIEW-NOTES.md` and `README.md` to match.
