import { api } from "./api.js";
import { renderNavbar } from "./navbar.js";
import { setCurrentUser, setPreferences } from "./storage.js";
import { qs, setButtonLoading, showAlert, clearAlert, showToast } from "./utils.js";
import { validateLogin, validateRegister, displayErrors, clearErrors, hasErrors } from "./validation.js";

renderNavbar();

const normalizeEmail = (email) => email.trim().toLowerCase();

const formData = (form) => Object.fromEntries(new FormData(form).entries());

const bindRegister = () => {
  const form = qs("#register-form");
  if (!form) return;

  form.addEventListener("input", () => {
    const data = formData(form);
    displayErrors(form, validateRegister(data));
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearAlert("#form-alert");
    const data = formData(form);
    const errors = validateRegister(data);
    displayErrors(form, errors);
    if (hasErrors(errors)) return;

    const button = form.querySelector("button[type='submit']");
    setButtonLoading(button, true);
    try {
      const users = await api.getUsers();
      const exists = users.some((user) => user.email.toLowerCase() === normalizeEmail(data.email));
      if (exists) {
        showAlert("#form-alert", "An account with this email already exists.");
        return;
      }
      const created = await api.createUser({
        fullName: data.fullName.trim(),
        email: normalizeEmail(data.email),
        password: data.password,
        createdAt: new Date().toISOString()
      });
      setCurrentUser({ id: created.id, fullName: created.fullName, email: created.email });
      setPreferences({ themePreference: "system", habitView: "grid", pageSize: 6 });
      showToast("Account created successfully.", "success");
      window.location.href = "dashboard.html";
    } catch (error) {
      showAlert("#form-alert", error.message);
    } finally {
      setButtonLoading(button, false);
    }
  });
};

const bindLogin = () => {
  const form = qs("#login-form");
  if (!form) return;

  form.addEventListener("input", () => {
    const data = formData(form);
    displayErrors(form, validateLogin(data));
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearErrors(form);
    clearAlert("#form-alert");
    const data = formData(form);
    const errors = validateLogin(data);
    displayErrors(form, errors);
    if (hasErrors(errors)) return;

    const button = form.querySelector("button[type='submit']");
    setButtonLoading(button, true);
    try {
      const users = await api.getUsers();
      const matched = users.find((user) => user.email.toLowerCase() === normalizeEmail(data.email) && user.password === data.password);
      if (!matched) {
        showAlert("#form-alert", "Invalid email or password.");
        return;
      }
      setCurrentUser({ id: matched.id, fullName: matched.fullName, email: matched.email });
      showToast("Logged in successfully.", "success");
      window.location.href = "dashboard.html";
    } catch (error) {
      showAlert("#form-alert", error.message);
    } finally {
      setButtonLoading(button, false);
    }
  });
};

bindRegister();
bindLogin();
