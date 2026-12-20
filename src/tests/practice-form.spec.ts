import { expect, test } from '../fixtures';
import {
  buildFormData,
  ERROR_MESSAGE,
  expectedConfirmationRows,
  INVALID_BORDER_COLOR,
  SUCCESS_MODAL_TITLE,
} from '../test-data/practice-form.data';

test.describe('Student Registration Form', () => {
  test('TC01 - should submit the form when all information is provided', async ({
    practiceForm,
  }) => {
    const data = buildFormData();

    await practiceForm.fillForm(data);
    await practiceForm.submit();

    await expect(practiceForm.successModal).toBeVisible();
    await expect(practiceForm.successModalTitle).toHaveText(SUCCESS_MODAL_TITLE);

    // Soft assertions report every wrong row in one run.
    for (const { label, value } of expectedConfirmationRows(data)) {
      await expect.soft(practiceForm.resultValue(label), label).toHaveText(value);
    }
  });

  test('TC02 - should block the submit when Mobile Number is missing', async ({ practiceForm }) => {
    await practiceForm.fillForm({ ...buildFormData(), mobileNumber: undefined });

    await practiceForm.submit();
    await expect(practiceForm.successModalTitle).toBeHidden();
    await expect(practiceForm.mobileInput).toHaveJSProperty('validationMessage', ERROR_MESSAGE);
    await expect(practiceForm.mobileInput).toHaveJSProperty('validity.valueMissing', true);
    await expect(practiceForm.mobileInput).toHaveCSS('border-color', INVALID_BORDER_COLOR);
  });
});
