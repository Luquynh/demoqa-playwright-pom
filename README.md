# DemoQA Automation Practice Form - Playwright POM

Automation assignment implemented with **Playwright Test + TypeScript + Page Object Model**.

## Test scenarios

- **TC01 - Happy flow:** enter all form information (including a date of birth picked from the calendar), submit, and verify the confirmation modal and each submitted value.
- **TC02 - Unhappy flow:** enter all information except Mobile Number, submit, verify native required-field validation on the Mobile Number field, and verify that the confirmation modal is not displayed.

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

File names are kebab-case (`practice-form.page.ts`) and module-level constants are UPPER_SNAKE_CASE; ESLint enforces both. Class names stay PascalCase.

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

## Design notes

- `PracticeFormPage` holds locators and user actions only. All assertions live in the test files.
- Everything on the page object is public except the page handle, so a test can use any locator or action without this class being touched.
- Locators are chosen by role, label, or placeholder where the page provides them. CSS selectors are used only for react-select and react-datepicker widgets, which have no accessible names.
- Test data is kept separately from test logic. `buildFormData(overrides)` returns a fresh valid data set, so a test only states what it varies. Every field of `PracticeFormData` is `readonly`: the base object is shared, so a test that mutated a value in place would corrupt the tests after it.
- Dates are structured as `{ day, month, year }` with `month` the English name (`'December'`), exactly as the calendar dropdown shows it, so the data reads the way a person would say it and no number-to-name mapping is needed.
- `fillForm` takes `Partial<PracticeFormData>` and skips a field only when it is `undefined`; an empty string is a value and is filled. A test leaves a field out with `{ ...buildFormData(), mobileNumber: undefined }`.
- Expected values are never written inline in a spec. `SUCCESS_MODAL_TITLE`, `ERROR_MESSAGE` and `INVALID_BORDER_COLOR` live beside the data in `src/test-data/practice-form.data.ts`.
- Each test gets a fresh form through a fixture in `src/fixtures/index.ts`, so the scenarios are independent. The fixture also blocks known ad hosts.
- TC01 asserts after submit only. It uses `expect.soft` per table row, with the rows from `expectedConfirmationRows(data)` and cells from `resultValue(label)`, so every wrong value is reported as Expected/Received in one run. The confirmation table already covers the date of birth and the subjects, so they are not checked a second time while filling.
- The date of birth is chosen through the calendar popup (month, year, day). The popup closes after a day is picked.
- Subjects are entered by typing, then clicking the filtered option (`subjectOption(subject)`) once it renders. Pressing Enter right after `fill()` is a race: if react-select has not re-rendered its menu yet, Enter is not intercepted and submits the form early instead.
- The negative test checks native constraint validation (`validationMessage`), the red border of the Mobile field, and that the success modal is not shown. The message text is Chromium's English wording.
- Tests use auto-waiting locators and web-first `expect` assertions. There are no fixed sleeps.

## Notes about the target website

DemoQA is a public practice site and may occasionally be slow. Third-party ad hosts are blocked in the fixture (`AD_HOSTS` in `src/fixtures/index.ts`); if a new ad overlay intercepts a click, add its host there instead of adding `waitForTimeout()` calls.

Verified against real traffic: without blocking, the page calls 23 distinct hosts, 7 of them ad requests matching `doubleclick.net`/`googlesyndication.com` (the GPT bootstrap scripts, `gampad/ads`, the `safeframe` ad iframe, a `pagead2` script). With the fixture's blocking active, only 5 hosts are called at all — blocking the two GPT bootstrap scripts stops the whole ad pipeline from starting, so even ad exchanges not listed in `AD_HOSTS` (OpenX, Criteo, ID5, crwdcntrl, adtrafficquality) never get called either.

Running many Chromium instances at once on a low-memory machine can crash browsers (`Target crashed`). If that happens, limit workers, for example `npx playwright test --workers=2`.
