import { getCurrentUser, clearSession } from "./storage.js";
import { createEl, applyTheme, toggleTheme } from "./utils.js";

const navLink = (href, label, icon) => {
  const item = createEl("li", { className: "nav-item" });
  const link = createEl("a", { className: "nav-link", attrs: { href } });
  link.appendChild(createEl("i", { className: `bi ${icon} me-1` }));
  link.appendChild(document.createTextNode(label));
  item.appendChild(link);
  return item;
};

export const renderNavbar = () => {
  applyTheme();
  const root = document.querySelector("#app-navbar");
  if (!root) return;
  const user = getCurrentUser();

  const nav = createEl("nav", { className: "navbar navbar-expand-lg sticky-top" });
  const container = createEl("div", { className: "container" });
  const brand = createEl("a", { className: "navbar-brand fw-bold", attrs: { href: user ? "dashboard.html" : "index.html" } });
  brand.appendChild(createEl("i", { className: "bi bi-check2-circle me-2" }));
  brand.appendChild(document.createTextNode("Habit Flow"));

  const toggle = createEl("button", {
    className: "navbar-toggler",
    attrs: { type: "button", "data-bs-toggle": "collapse", "data-bs-target": "#mainNav", "aria-controls": "mainNav", "aria-expanded": "false", "aria-label": "Toggle navigation" }
  });
  toggle.appendChild(createEl("span", { className: "navbar-toggler-icon" }));

  const collapse = createEl("div", { className: "collapse navbar-collapse", attrs: { id: "mainNav" } });
  const left = createEl("ul", { className: "navbar-nav me-auto mb-2 mb-lg-0" });
  const right = createEl("ul", { className: "navbar-nav ms-auto align-items-lg-center gap-lg-2" });

  if (user) {
    left.appendChild(navLink("dashboard.html", "Dashboard", "bi-speedometer2"));
    left.appendChild(navLink("habits.html", "Habits", "bi-list-check"));
    left.appendChild(navLink("profile.html", "Profile", "bi-person"));
    const hello = createEl("li", { className: "nav-item dropdown" });
    const dropdown = createEl("button", {
      className: "btn btn-outline-primary btn-sm dropdown-toggle",
      text: `Hello, ${user.fullName?.split(" ")[0] || "User"}`,
      attrs: { type: "button", "data-bs-toggle": "dropdown", "aria-expanded": "false" }
    });
    const menu = createEl("ul", { className: "dropdown-menu dropdown-menu-end" });
    const profileItem = createEl("li");
    profileItem.appendChild(createEl("a", { className: "dropdown-item", text: "Profile", attrs: { href: "profile.html" } }));
    menu.appendChild(profileItem);
    hello.appendChild(dropdown);
    hello.appendChild(menu);
    right.appendChild(hello);
    const logoutItem = createEl("li", { className: "nav-item" });
    const logout = createEl("button", { className: "btn btn-outline-danger btn-sm", attrs: { type: "button", id: "logout-btn" } });
    logout.appendChild(createEl("i", { className: "bi bi-box-arrow-right me-1" }));
    logout.appendChild(document.createTextNode("Logout"));
    logoutItem.appendChild(logout);
    right.appendChild(logoutItem);
  } else {
    right.appendChild(navLink("login.html", "Login", "bi-box-arrow-in-right"));
    const registerItem = createEl("li", { className: "nav-item" });
    const register = createEl("a", { className: "btn btn-primary btn-sm", attrs: { href: "register.html" } });
    register.appendChild(createEl("i", { className: "bi bi-person-plus me-1" }));
    register.appendChild(document.createTextNode("Register"));
    registerItem.appendChild(register);
    right.appendChild(registerItem);
  }

  const themeItem = createEl("li", { className: "nav-item" });
  const themeButton = createEl("button", {
    className: "btn btn-outline-primary btn-sm",
    attrs: { type: "button", id: "theme-toggle", title: "Toggle dark mode" }
  });
  themeButton.appendChild(createEl("i", { className: "bi bi-moon-stars" }));
  themeItem.appendChild(themeButton);
  right.appendChild(themeItem);

  collapse.appendChild(left);
  collapse.appendChild(right);
  container.appendChild(brand);
  container.appendChild(toggle);
  container.appendChild(collapse);
  nav.appendChild(container);
  root.replaceChildren(nav);

  root.addEventListener("click", (event) => {
    if (event.target.closest("#theme-toggle")) toggleTheme();
    if (event.target.closest("#logout-btn")) {
      clearSession();
      window.location.href = "login.html";
    }
  });
};
