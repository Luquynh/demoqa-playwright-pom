import { test as base } from '@playwright/test';
import { PracticeFormPage } from '../pages/practice-form.page';

/** Third-party ad hosts that render iframes over the form and can intercept clicks. */
const AD_HOSTS = /(doubleclick\.net|googlesyndication\.com|adservice\.google\.|adplus\.)/;

interface Fixtures {
  practiceForm: PracticeFormPage;
}

export const test = base.extend<Fixtures>({
  practiceForm: async ({ page }, use) => {
    await page.route(AD_HOSTS, (route) => route.abort());

    const practiceForm = new PracticeFormPage(page);
    await practiceForm.goto();
    await use(practiceForm);
  },
});

export { expect } from '@playwright/test';
