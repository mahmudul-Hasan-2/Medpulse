export function validateLoginForm(email: string, password: string) {
  const errors: Record<string, string> = {};
  if (!email.trim()) {
    errors.email = "Email address is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (!password) {
    errors.password = "Password is required.";
  }
  return errors;
}

export function validateRegisterForm(input: {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
}) {
  const errors: Record<string, string> = {};
  if (input.fullName.trim().length < 2) {
    errors.fullName = "Full name must be at least 2 characters.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email = "Please provide a valid email address.";
  }
  if (input.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }
  if (
    input.phone &&
    input.phone.trim().length > 0 &&
    input.phone.trim().length < 6
  ) {
    errors.phone = "Phone number looks too short.";
  }
  return errors;
}

export function extractApiFieldErrors(err: unknown): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  const details = (
    err as { response?: { data?: { details?: Record<string, string[]> } } }
  )?.response?.data?.details;

  if (details && typeof details === "object") {
    for (const [key, messages] of Object.entries(details)) {
      const cleanKey = key.replace(/^body\./, "");
      if (Array.isArray(messages) && messages[0]) {
        fieldErrors[cleanKey] = messages[0];
      }
    }
  }
  return fieldErrors;
}
