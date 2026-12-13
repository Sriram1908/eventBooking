const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PRICE = /^\d{1,8}(\.\d{1,2})?$/;

function checkEmail(errors, email) {
  const value = email.trim();
  if (!value) errors.email = "Enter your email address";
  else if (!EMAIL.test(value)) errors.email = "Enter a valid email address";
  else if (value.length > 150) errors.email = "Use at most 150 characters";
}

function checkText(errors, field, value, label, max) {
  const trimmed = value.trim();
  if (!trimmed) errors[field] = `Enter ${label}`;
  else if (trimmed.length > max) errors[field] = `Use at most ${max} characters`;
}

// Each validator returns { field: message }. An empty object means the form is valid.
// The limits mirror the backend's bean validation.

export function validateLogin({ email, password }) {
  const errors = {};
  checkEmail(errors, email);
  if (!password) errors.password = "Enter your password";
  return errors;
}

export function validateRegister({ name, email, password, confirmPassword }) {
  const errors = {};
  checkText(errors, "name", name, "your name", 100);
  checkEmail(errors, email);
  if (password.length < 8) errors.password = "Use at least 8 characters";
  else if (password.length > 72) errors.password = "Use at most 72 characters";
  if (confirmPassword !== password) errors.confirmPassword = "Passwords don't match";
  return errors;
}

export function validateEventForm(values, { includeSeats = true } = {}) {
  const errors = {};
  checkText(errors, "code", values.code, "an event code", 30);
  checkText(errors, "name", values.name, "an event name", 150);
  checkText(errors, "venue", values.venue, "a venue", 150);
  if (!values.category.trim()) errors.category = "Choose a category";
  if (!values.startTime || Number.isNaN(new Date(values.startTime).getTime())) {
    errors.startTime = "Pick a date and time";
  }
  if (!PRICE.test(values.ticketPrice.trim())) {
    errors.ticketPrice = "Enter a price like 499 or 499.50";
  }
  if (includeSeats && !/^\d{1,9}$/.test(values.seatsAvailable.trim())) {
    errors.seatsAvailable = "Enter a whole number of 0 or more";
  }
  return errors;
}

/** Returns an error message, or undefined when the value is fine. */
export function validateSeatsToAdd(value) {
  const trimmed = value.trim();
  const valid = /^\d{1,9}$/.test(trimmed) && Number(trimmed) >= 1;
  return valid ? undefined : "Enter a whole number of at least 1";
}