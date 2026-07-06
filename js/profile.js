import { api } from "./api.js";
import { renderNavbar } from "./navbar.js";
import { getCurrentUser, setCurrentUser, getPreferences, setPreferences, setDarkMode } from "./storage.js";
import { qs, requireAuth, showAlert, clearAlert, showToast, setButtonLoading, applyTheme } from "./utils.js";
import { validateProfile, displayErrors, hasErrors } from "./validation.js";

renderNavbar();
const currentUser = requireAuth();
const form = qs("#profile-form");

const initials = (name) => name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

const renderProfile = () => {
  const user = getCurrentUser();
  qs("#profile-name").textContent = user.fullName;
  qs("#profile-email").textContent = user.email;
  qs("#avatar").textContent = initials(user.fullName);
  form.elements.fullName.value = user.fullName;
  form.elements.email.value = user.email;
  form.elements.themePreference.value = getPreferences().themePreference || "system";
};

form.addEventListener("input", () => {
  displayErrors(form, validateProfile(Object.fromEntries(new FormData(form).entries())));
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearAlert("#form-alert");
  const data = Object.fromEntries(new FormData(form).entries());
  const errors = validateProfile(data);
  displayErrors(form, errors);
  if (hasErrors(errors)) return;
  const button = form.querySelector("button[type='submit']");
  setButtonLoading(button, true);
  try {
    const updated = await api.updateUser(currentUser.id, {
      fullName: data.fullName.trim(),
      email: data.email.trim().toLowerCase()
    });
    setCurrentUser({ id: updated.id, fullName: updated.fullName, email: updated.email });
    setPreferences({ themePreference: data.themePreference });
    if (data.themePreference === "dark") setDarkMode(true);
    if (data.themePreference === "light") setDarkMode(false);
    applyTheme();
    renderNavbar();
    renderProfile();
    showToast("Profile updated successfully.", "success");
  } catch (error) {
    showAlert("#form-alert", error.message);
  } finally {
    setButtonLoading(button, false);
  }
});

renderProfile();
