export const validators = {
  required: (value, label) => value.trim() ? "" : `${label} is required.`,
  minLength: (value, length, label) => value.trim().length >= length ? "" : `${label} must be at least ${length} characters.`,
  maxLength: (value, length, label) => value.trim().length <= length ? "" : `${label} must be ${length} characters or fewer.`,
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? "" : "Enter a valid email address.",
  noSpaces: (value, label) => /\s/.test(value) ? `${label} cannot contain spaces.` : "",
  alphaName: (value) => /^[a-zA-Z\s.'-]+$/.test(value.trim()) ? "" : "Name can only include letters, spaces, apostrophes, periods, and hyphens.",
  passwordStrong: (value) => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/.test(value) ? "" : "Password needs 8+ chars, uppercase, lowercase, number, and special character.",
  matches: (value, other, label) => value === other ? "" : `${label} does not match.`,
  numberRange: (value, min, max, label) => {
    const number = Number(value);
    return Number.isInteger(number) && number >= min && number <= max ? "" : `${label} must be between ${min} and ${max}.`;
  },
  dateNotPast: (value, label) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(value) >= today ? "" : `${label} cannot be in the past.`;
  },
  validTime: (value) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? "" : "Choose a valid reminder time.",
  oneOf: (value, list, label) => list.includes(value) ? "" : `Choose a valid ${label}.`
};

const firstError = (checks) => checks.find(Boolean) || "";

export const validateRegister = ({ fullName, email, password, confirmPassword }) => ({
  fullName: firstError([
    validators.required(fullName, "Full name"),
    validators.minLength(fullName, 3, "Full name"),
    validators.maxLength(fullName, 60, "Full name"),
    validators.alphaName(fullName),
    fullName.trim().split(/\s+/).length >= 2 ? "" : "Enter first and last name."
  ]),
  email: firstError([
    validators.required(email, "Email"),
    validators.email(email),
    validators.maxLength(email, 80, "Email"),
    validators.noSpaces(email, "Email"),
    email.toLowerCase().endsWith(".com") || email.toLowerCase().endsWith(".in") || email.toLowerCase().endsWith(".org") ? "" : "Use a common domain such as .com, .in, or .org."
  ]),
  password: firstError([
    validators.required(password, "Password"),
    validators.passwordStrong(password),
    validators.maxLength(password, 64, "Password"),
    validators.noSpaces(password, "Password"),
    /(.)\1\1/.test(password) ? "Avoid three repeated characters in a row." : ""
  ]),
  confirmPassword: firstError([
    validators.required(confirmPassword, "Confirm password"),
    validators.matches(confirmPassword, password, "Confirm password"),
    validators.minLength(confirmPassword, 8, "Confirm password"),
    validators.noSpaces(confirmPassword, "Confirm password"),
    confirmPassword ? "" : "Confirm password is required."
  ])
});

export const validateLogin = ({ email, password }) => ({
  email: firstError([
    validators.required(email, "Email"),
    validators.email(email),
    validators.maxLength(email, 80, "Email"),
    validators.noSpaces(email, "Email"),
    email.includes("@") ? "" : "Email must include @."
  ]),
  password: firstError([
    validators.required(password, "Password"),
    validators.minLength(password, 8, "Password"),
    validators.maxLength(password, 64, "Password"),
    validators.noSpaces(password, "Password"),
    /[A-Za-z]/.test(password) ? "" : "Password must include letters."
  ])
});

export const validateHabit = ({ name, description, category, priority, targetDays, reminderTime, startDate, status }, categories = []) => ({
  name: firstError([
    validators.required(name, "Habit name"),
    validators.minLength(name, 3, "Habit name"),
    validators.maxLength(name, 48, "Habit name"),
    /^[a-zA-Z0-9\s'-]+$/.test(name.trim()) ? "" : "Habit name uses unsupported characters.",
    /^\d+$/.test(name.trim()) ? "Habit name cannot be only numbers." : ""
  ]),
  description: firstError([
    validators.required(description, "Description"),
    validators.minLength(description, 10, "Description"),
    validators.maxLength(description, 180, "Description"),
    description.trim().split(/\s+/).length >= 3 ? "" : "Description needs at least three words.",
    /https?:\/\//i.test(description) ? "Description cannot include links." : ""
  ]),
  category: firstError([
    validators.required(category, "Category"),
    validators.oneOf(category, categories.map((item) => item.name), "category"),
    validators.maxLength(category, 30, "Category"),
    /^[a-zA-Z\s]+$/.test(category) ? "" : "Category must contain letters only.",
    category !== "Choose category" ? "" : "Choose a category."
  ]),
  priority: firstError([
    validators.required(priority, "Priority"),
    validators.oneOf(priority, ["High", "Medium", "Low"], "priority"),
    validators.maxLength(priority, 10, "Priority"),
    /^[A-Z]/.test(priority) ? "" : "Priority must be capitalized.",
    priority !== "Urgent" ? "" : "Use High instead of Urgent."
  ]),
  targetDays: firstError([
    validators.required(targetDays, "Target days"),
    validators.numberRange(targetDays, 1, 365, "Target days"),
    Number(targetDays) % 1 === 0 ? "" : "Target days must be a whole number.",
    Number(targetDays) !== 0 ? "" : "Target days cannot be zero.",
    Number(targetDays) <= 365 ? "" : "Target days cannot exceed a year."
  ]),
  reminderTime: firstError([
    validators.required(reminderTime, "Reminder time"),
    validators.validTime(reminderTime),
    reminderTime !== "00:00" ? "" : "Choose a more intentional reminder time.",
    reminderTime.length === 5 ? "" : "Use HH:MM time format.",
    reminderTime.includes(":") ? "" : "Time must include a colon."
  ]),
  startDate: firstError([
    validators.required(startDate, "Start date"),
    validators.dateNotPast(startDate, "Start date"),
    /^\d{4}-\d{2}-\d{2}$/.test(startDate) ? "" : "Use a valid date.",
    Number(startDate.slice(0, 4)) >= 2024 ? "" : "Choose a current start year.",
    Number(startDate.slice(0, 4)) <= 2035 ? "" : "Choose a realistic start year."
  ]),
  status: firstError([
    validators.required(status, "Status"),
    validators.oneOf(status, ["Pending", "Completed"], "status"),
    validators.maxLength(status, 12, "Status"),
    /^[A-Z]/.test(status) ? "" : "Status must be capitalized.",
    status !== "Archived" ? "" : "Archived is not available."
  ])
});

export const validateProfile = ({ fullName, email, themePreference }) => ({
  fullName: firstError([
    validators.required(fullName, "Full name"),
    validators.minLength(fullName, 3, "Full name"),
    validators.maxLength(fullName, 60, "Full name"),
    validators.alphaName(fullName),
    fullName.trim().split(/\s+/).length >= 2 ? "" : "Enter first and last name."
  ]),
  email: firstError([
    validators.required(email, "Email"),
    validators.email(email),
    validators.maxLength(email, 80, "Email"),
    validators.noSpaces(email, "Email"),
    email.includes(".") ? "" : "Email must include a domain."
  ]),
  themePreference: firstError([
    validators.required(themePreference, "Theme preference"),
    validators.oneOf(themePreference, ["system", "light", "dark"], "theme preference"),
    validators.maxLength(themePreference, 10, "Theme preference"),
    /^[a-z]+$/.test(themePreference) ? "" : "Theme preference must be lowercase.",
    themePreference !== "auto" ? "" : "Use system instead of auto."
  ])
});

export const hasErrors = (errors) => Object.values(errors).some(Boolean);

export const displayErrors = (form, errors) => {
  Object.entries(errors).forEach(([field, message]) => {
    const control = form.elements[field];
    const error = form.querySelector(`[data-error-for="${field}"]`);
    control?.classList.toggle("is-invalid", Boolean(message));
    if (error) error.textContent = message;
  });
};

export const clearErrors = (form) => {
  form.querySelectorAll(".is-invalid").forEach((field) => field.classList.remove("is-invalid"));
  form.querySelectorAll("[data-error-for]").forEach((node) => {
    node.textContent = "";
  });
};
