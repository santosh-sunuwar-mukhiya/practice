export type ValidationErrors = Record<string, string>;

export class Validator {
  static validateFarmer(input: { fullName: string; phone: string; pin: string; village: string }): ValidationErrors {
    const errors: ValidationErrors = {};
    const name = input.fullName.trim();
    if (name.length === 0) errors.fullName = 'Name is required.';
    else if (name.length < 3 || name.length > 50 || !/^([\p{L} ])+$/u.test(name)) errors.fullName = 'Name must be 3–50 letters and spaces.';
    if (!/^9[78]\d{8}$/.test(input.phone.trim())) errors.phone = 'Phone must be 10 digits starting with 97 or 98.';
    if (!/^\d{4}$/.test(input.pin.trim())) errors.pin = 'PIN must be exactly 4 digits.';
    if (input.village.trim().length === 0) errors.village = 'Village is required.';
    return errors;
  }

  static validateGrade(input: { gradeCode: string; name: string; ratePerKg: string | number }): ValidationErrors {
    const errors: ValidationErrors = {};
    if (input.gradeCode.trim().length === 0) errors.gradeCode = 'Grade code is required.';
    if (input.name.trim().length === 0) errors.name = 'Grade name is required.';
    const rate = Number(input.ratePerKg);
    if (!Number.isFinite(rate) || rate <= 0) errors.ratePerKg = 'Rate must be a number greater than zero.';
    return errors;
  }

  static validateCollection(input: {
    weightKg: string | number; collectionDate: string; farmerId: string; gradeCode: string; note: string;
  }): ValidationErrors {
    const errors: ValidationErrors = {};
    const weightRaw = String(input.weightKg).trim();
    const weight = Number(weightRaw);
    if (weightRaw.length === 0 || !Number.isFinite(weight)) errors.weightKg = 'Weight must be a number like 12.5';
    else if (weight <= 0) errors.weightKg = "Weight can't be negative or zero";
    else if (weight > 200) errors.weightKg = 'Weight cannot be more than 200 kg.';

    const date = input.collectionDate;
    const validShape = /^\d{4}-\d{2}-\d{2}$/.test(date);
    const parts = validShape ? date.split('-') : ['0', '0', '0'];
    const year = Number(parts[0]);
    const month = Number(parts[1]);
    const day = Number(parts[2]);
    const parsed = new Date(year, month - 1, day);
    // Compare local calendar fields; toISOString() would shift Nepal's midnight into the prior UTC day.
    const roundTrip = validShape && parsed.getFullYear() === year && parsed.getMonth() === month - 1 && parsed.getDate() === day;
    const today = new Date();
    const todayText = Validator.toDateString(today);
    const earliest = new Date(today.getFullYear() - 2, today.getMonth(), today.getDate());
    const earliestText = Validator.toDateString(earliest);
    if (!validShape || !roundTrip) errors.collectionDate = 'Date must be a valid date in YYYY-MM-DD format.';
    else if (date < earliestText || date > todayText) errors.collectionDate = `Date must be between ${earliestText} and ${todayText}.`;

    if (input.farmerId.trim().length === 0) errors.farmerId = 'Select a farmer.';
    if (input.gradeCode.trim().length === 0) errors.gradeCode = 'Select a grade.';
    if (input.note.length > 120) errors.note = 'Note must be 120 characters or fewer.';
    return errors;
  }

  static toDateString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  static isValidPin(pin: string): boolean {
    return /^\d{4}$/.test(pin);
  }
}
