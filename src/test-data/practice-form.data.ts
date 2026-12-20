import { basename, resolve } from 'node:path';
import type { ConfirmationRow, PracticeFormData } from './types';

/** Absolute path, so the test works no matter which folder Playwright is started from. */
const PROFILE_PICTURE_PATH = resolve(__dirname, '..', 'test-assets', 'profile.png');

const BASE_FORM_DATA: PracticeFormData = {
  firstName: 'Alex',
  lastName: 'Morgan',
  email: 'alex.morgan@example.com',
  gender: 'Male',
  mobileNumber: '9876543210',
  dateOfBirth: { day: 15, month: 'December', year: 1990 },
  subjects: ['Maths', 'English'],
  hobbies: ['Sports', 'Reading'],
  picturePath: PROFILE_PICTURE_PATH,
  currentAddress: '221B Baker Street, London',
  state: 'NCR',
  city: 'Delhi',
};

export function buildFormData(overrides: Partial<PracticeFormData> = {}): PracticeFormData {
  return { ...BASE_FORM_DATA, ...overrides };
}

export function expectedConfirmationRows(data: PracticeFormData): ConfirmationRow[] {
  // DemoQA shows the date as "15 December,1990": no space after the comma.
  const { day, month, year } = data.dateOfBirth;

  return [
    { label: 'Student Name', value: `${data.firstName} ${data.lastName}` },
    { label: 'Student Email', value: data.email },
    { label: 'Gender', value: data.gender },
    { label: 'Mobile', value: data.mobileNumber },
    { label: 'Date of Birth', value: `${day} ${month},${year}` },
    { label: 'Subjects', value: data.subjects.join(', ') },
    { label: 'Hobbies', value: data.hobbies.join(', ') },
    { label: 'Picture', value: basename(data.picturePath) },
    { label: 'Address', value: data.currentAddress },
    { label: 'State and City', value: `${data.state} ${data.city}` },
  ];
}

export const SUCCESS_MODAL_TITLE = 'Thanks for submitting the form';

/** Chromium's English wording for an empty required field. Other browsers word it differently. */
export const ERROR_MESSAGE = 'Please fill out this field.';

/** Bootstrap's red border on an invalid field, shown after a blocked submit. */
export const INVALID_BORDER_COLOR = 'rgb(220, 53, 69)';
