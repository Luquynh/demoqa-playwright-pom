export type Gender = 'Male' | 'Female' | 'Other';
export type Hobby = 'Sports' | 'Reading' | 'Music';

/** Month names exactly as the calendar's month dropdown and the result table show them. */
export type Month =
  | 'January'
  | 'February'
  | 'March'
  | 'April'
  | 'May'
  | 'June'
  | 'July'
  | 'August'
  | 'September'
  | 'October'
  | 'November'
  | 'December';

export interface DateOfBirth {
  readonly day: number;
  readonly month: Month;
  readonly year: number;
}

/**
 * Everything the form shows after a successful submit.
 * Every field is readonly: one base object is shared by all tests, so a test that
 * changed a value in place would change it for every test after it.
 */
export interface PracticeFormData {
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly gender: Gender;
  readonly mobileNumber: string;
  readonly dateOfBirth: DateOfBirth;
  readonly subjects: readonly string[];
  readonly hobbies: readonly Hobby[];
  /** Absolute path of the file to upload as the picture. */
  readonly picturePath: string;
  readonly currentAddress: string;
  readonly state: string;
  readonly city: string;
}

/** One row of the confirmation table: the label column and the value column. */
export interface ConfirmationRow {
  readonly label: string;
  readonly value: string;
}
