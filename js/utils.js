import { getDarkMode, setDarkMode } from "./storage.js";

export const qs = (selector, root = document) => root.querySelector(selector);
export const qsa = (selector, root = document) => [...root.querySelectorAll(selector)];

export const createEl = (tag, options = {}) => {
  const element = document.createElement(tag);
  const {
    className,
    text,
    attrs = {},
    dataset = {},
    children = []
  } = options;

  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  Object.entries(attrs).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== false) {
      element.setAttribute(key, value === true ? "" : value);
    }
  });
  Object.entries(dataset).forEach(([key, value]) => {
    element.dataset[key] = value;
  });
  children.forEach((child) => element.appendChild(child));
  return element;
};

export const showToast = (message, type = "success") => {
  const area = qs("#toast-area");
  if (!area || !window.bootstrap) return;
  const toast = createEl("div", {
    className: `toast align-items-center text-bg-${type} border-0`,
    attrs: { role: "alert", "aria-live": "assertive", "aria-atomic": "true" }
  });
  const row = createEl("div", { className: "d-flex" });
  row.appendChild(createEl("div", { className: "toast-body", text: message }));
  const close = createEl("button", {
    className: "btn-close btn-close-white me-2 m-auto",
    attrs: { type: "button", "data-bs-dismiss": "toast", "aria-label": "Close" }
  });
  row.appendChild(close);
  toast.appendChild(row);
  area.appendChild(toast);
  const instance = new bootstrap.Toast(toast, { delay: 2800 });
  instance.show();
  toast.addEventListener("hidden.bs.toast", () => toast.remove());
};

export const setButtonLoading = (button, loading) => {
  if (!button) return;
  button.disabled = loading;
  qs(".submit-label", button)?.classList.toggle("d-none", loading);
  qs(".submit-spinner", button)?.classList.toggle("d-none", !loading);
};

export const showAlert = (target, message, type = "danger") => {
  const area = typeof target === "string" ? qs(target) : target;
  if (!area) return;
  const alert = createEl("div", {
    className: `alert alert-${type}`,
    attrs: { role: "alert" },
    text: message
  });
  area.replaceChildren(alert);
};

export const clearAlert = (target) => {
  const area = typeof target === "string" ? qs(target) : target;
  area?.replaceChildren();
};

export const requireAuth = () => {
  const user = JSON.parse(localStorage.getItem("habitFlowCurrentUser") || "null");
  if (!user) window.location.href = "login.html";
  return user;
};

export const formatDate = (value) => {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
};

export const todayISO = () => new Date().toISOString().slice(0, 10);

export const applyTheme = () => {
  document.body.classList.toggle("dark-mode", getDarkMode());
};

export const toggleTheme = () => {
  const next = !getDarkMode();
  setDarkMode(next);
  applyTheme();
  showToast(next ? "Dark mode enabled" : "Light mode enabled", "primary");
};

export const renderEmptyState = ({ icon = "bi-inbox", title, message, actionText, actionId } = {}) => {
  const wrap = createEl("div", { className: "empty-state text-center p-4 mx-auto" });
  wrap.appendChild(createEl("i", { className: `bi ${icon} display-4 text-primary` }));
  wrap.appendChild(createEl("h2", { className: "h4 mt-3", text: title }));
  wrap.appendChild(createEl("p", { className: "text-secondary", text: message }));
  if (actionText && actionId) {
    wrap.appendChild(createEl("button", {
      className: "btn btn-primary",
      text: actionText,
      attrs: { type: "button", id: actionId }
    }));
  }
  return wrap;
};

export const renderSkeletonGrid = (count = 6) => {
  const row = createEl("div", { className: "row g-3" });
  Array.from({ length: count }).forEach(() => {
    const col = createEl("div", { className: "col-md-6 col-xl-4" });
    col.appendChild(createEl("div", { className: "skeleton" }));
    row.appendChild(col);
  });
  return row;
};

export const quoteOfDay = () => {
  const quotes = [
    "Small choices become strong identities.",
    "A good day is built one repeatable action at a time.",
    "Consistency is quiet, then suddenly visible.",
    "Protect the next tiny win.",
    "Progress loves a clear ritual."
  ];
  const index = new Date().getDate() % quotes.length;
  return quotes[index];
};
