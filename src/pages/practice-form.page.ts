import type { Locator, Page } from '@playwright/test';
import type { DateOfBirth, Gender, Hobby, PracticeFormData } from '../test-data/types';

export class PracticeFormPage {
  private readonly page: Page;

  readonly form: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly mobileInput: Locator;
  readonly currentAddressInput: Locator;
  readonly pictureInput: Locator;
  readonly dateOfBirthInput: Locator;
  readonly datePicker: Locator;
  readonly datePickerMonthSelect: Locator;
  readonly datePickerYearSelect: Locator;
  readonly subjectsInput: Locator;
  readonly selectedSubjects: Locator;
  readonly stateDropdown: Locator;
  readonly cityDropdown: Locator;
  readonly submitButton: Locator;
  readonly successModal: Locator;
  readonly successModalTitle: Locator;

  constructor(page: Page) {
    this.page = page;

    this.form = page.locator('#userForm');

    this.firstNameInput = page.getByPlaceholder('First Name');
    this.lastNameInput = page.getByPlaceholder('Last Name');
    this.emailInput = page.getByPlaceholder('name@example.com');
    this.mobileInput = page.getByPlaceholder('Mobile Number');
    this.currentAddressInput = page.getByPlaceholder('Current Address');
    this.pictureInput = page.locator('#uploadPicture');

    this.dateOfBirthInput = page.locator('#dateOfBirthInput');
    this.datePicker = page.locator('.react-datepicker');
    this.datePickerMonthSelect = this.datePicker.locator('.react-datepicker__month-select');
    this.datePickerYearSelect = this.datePicker.locator('.react-datepicker__year-select');

    this.subjectsInput = page.locator('#subjectsInput');
    this.selectedSubjects = page.locator('.subjects-auto-complete__multi-value__label');

    this.stateDropdown = page.locator('#state');
    this.cityDropdown = page.locator('#city');

    this.submitButton = page.getByRole('button', { name: 'Submit', exact: true });

    this.successModal = page.getByRole('dialog');
    this.successModalTitle = this.successModal.locator('#example-modal-sizes-title-lg');
  }

  async goto(): Promise<void> {
    await this.page.goto('/automation-practice-form');
    await this.waitForLogoToLoad();
  }

  /** The logo has no reserved size, so the form shifts down when it loads. */
  async waitForLogoToLoad(): Promise<void> {
    await this.page.locator('header img').waitFor({ state: 'visible' });
  }

  /** Fills every field the data defines; a field the data leaves out is not touched. */
  async fillForm(data: Partial<PracticeFormData>): Promise<void> {
    await this.fillIfDefined(this.firstNameInput, data.firstName);
    await this.fillIfDefined(this.lastNameInput, data.lastName);
    await this.fillIfDefined(this.emailInput, data.email);
    if (data.gender !== undefined) await this.genderOption(data.gender).check();
    await this.fillIfDefined(this.mobileInput, data.mobileNumber);
    if (data.dateOfBirth !== undefined) await this.selectDateOfBirth(data.dateOfBirth);
    await this.addSubjects(data.subjects ?? []);
    await this.selectHobbies(data.hobbies ?? []);
    if (data.picturePath !== undefined) await this.pictureInput.setInputFiles(data.picturePath);
    await this.fillIfDefined(this.currentAddressInput, data.currentAddress);
    // The city list only loads after a state is chosen, so the order matters.
    if (data.state !== undefined) await this.selectDropdownOption(this.stateDropdown, data.state);
    if (data.city !== undefined) await this.selectDropdownOption(this.cityDropdown, data.city);
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }

  /** The value cell next to a label in the confirmation modal, e.g. "Gender" -> "Male". */
  resultValue(label: string): Locator {
    return this.successModal
      .getByRole('row')
      .filter({ has: this.page.getByRole('cell', { name: label, exact: true }) })
      .getByRole('cell')
      .nth(1);
  }

  /** A day in the open calendar. Days shown from the neighbouring months are excluded. */
  dayOption(day: number): Locator {
    return this.datePicker
      .locator('.react-datepicker__day:not(.react-datepicker__day--outside-month)')
      .getByText(String(day), { exact: true });
  }

  genderOption(gender: Gender): Locator {
    return this.page.getByLabel(gender, { exact: true });
  }

  hobbyOption(hobby: Hobby): Locator {
    return this.page.getByLabel(hobby, { exact: true });
  }

  /**
   * Fills the input when the data defines a value for this field.
   * `undefined` means "the data has no value for this field", so the input is left as it is.
   * An empty string is a value, and filling it clears the input.
   */
  async fillIfDefined(input: Locator, value: string | undefined): Promise<void> {
    if (value === undefined) return;
    await input.fill(value);
  }

  async selectDateOfBirth(date: DateOfBirth): Promise<void> {
    await this.dateOfBirthInput.click();
    await this.datePickerMonthSelect.selectOption({ label: date.month });
    await this.datePickerYearSelect.selectOption({ label: String(date.year) });
    await this.dayOption(date.day).click();
  }

  /** The filtered option in the open subjects menu, e.g. while typing "English". */
  subjectOption(subject: string): Locator {
    return this.page.locator('.subjects-auto-complete__option').getByText(subject, { exact: true });
  }


  async addSubjects(subjects: readonly string[]): Promise<void> {
    for (const subject of subjects) {
      await this.subjectsInput.fill(subject);
      await this.subjectOption(subject).click();
    }
  }

  async selectHobbies(hobbies: readonly Hobby[]): Promise<void> {
    for (const hobby of hobbies) {
      await this.hobbyOption(hobby).check();
    }
  }

  async selectDropdownOption(dropdown: Locator, option: string): Promise<void> {
    await dropdown.click();
    await dropdown.getByText(option, { exact: true }).click();
  }
}
