# DemoQA Automation Practice Form - Playwright POM

Automation assignment implemented with **Playwright Test + TypeScript + Page Object Model**.

## Project structure

```text
src/fixtures/index.ts                # test.extend fixture (fresh form, ads blocked); re-exports expect
src/pages/practice-form.page.ts      # Locators, page actions, resultValue(label)
src/tests/practice-form.spec.ts      # TC01 and TC02
src/test-data/types.ts               # Types for the form data
src/test-data/practice-form.data.ts  # buildFormData() factory and shared constants
src/test-assets/profile.png          # Image for the Picture field
playwright.config.ts                 # Chromium project, timeout, report
eslint.config.mjs                    # ESLint (typescript-eslint, playwright, kebab-case files, UPPER_CASE constants)
.prettierrc.json                     # Prettier formatting rules
```

## Requirements

- Node.js 22.15 or newer (needed for `--use-system-ca`, see below)
- npm

## Install and run

```bash
npm install
npx playwright install chromium
npm test
```

### Browser download fails with `UNABLE_TO_GET_ISSUER_CERT_LOCALLY`

On networks that intercept HTTPS (for example a corporate proxy), Node does not trust the company root certificate and the Playwright browser download fails. Tell Node to use the Windows certificate store:

```powershell
$env:NODE_OPTIONS = "--use-system-ca"
npx playwright install chromium
npm test
```

To make this permanent for your Windows user, run once:

```powershell
[Environment]::SetEnvironmentVariable('NODE_OPTIONS', '--use-system-ca', 'User')
```

`npm test` already runs headed locally (`headless: IS_CI` in `playwright.config.ts`); CI stays headless since it has no display. `npm run test:headed` still works, it is just redundant locally now:

```bash
npm run test:headed
```

Run in Playwright UI mode:

```bash
npm run test:ui
```

Open the HTML report after a test run:

```bash
npm run report
```

Code quality checks:

```bash
npm run check         # typecheck + lint + format:check in one go
npm run typecheck     # tsc --noEmit
npm run lint          # ESLint (includes no-floating-promises)
npm run format:check  # Prettier
```

Point at another environment with `BASE_URL`:

```bash
BASE_URL=https://demoqa.com npx playwright test
```
