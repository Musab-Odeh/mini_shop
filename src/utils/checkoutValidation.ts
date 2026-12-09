export interface CheckoutFormValues {
  fullName: string;
  email: string;
  address: string;
}

export type CheckoutField = keyof CheckoutFormValues;

export type CheckoutErrors = Partial<Record<CheckoutField, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateCheckoutForm(
  values: CheckoutFormValues
): CheckoutErrors {
  const errors: CheckoutErrors = {};

  const trimmedName = values.fullName.trim();
  if (!trimmedName) {
    errors.fullName = "Full name is required";
  } else if (trimmedName.length < 2) {
    errors.fullName = "Enter at least 2 characters";
  }

  const trimmedEmail = values.email.trim();
  if (!trimmedEmail) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = "Enter a valid email address";
  }

  const trimmedAddress = values.address.trim();
  if (!trimmedAddress) {
    errors.address = "Address is required";
  } else if (trimmedAddress.length < 5) {
    errors.address = "Enter a valid street and city";
  }

  return errors;
}

export function isCheckoutFormValid(errors: CheckoutErrors): boolean {
  return Object.keys(errors).length === 0;
}

export function extractFirstName(fullName: string): string {
  const firstToken = fullName.trim().split(/\s+/)[0];
  return firstToken || "there";
}