import { api } from "./api.js";
import { renderNavbar } from "./navbar.js";
import { getFavoriteHabits, setFavoriteHabits } from "./storage.js";
import { createEl, qs, requireAuth, renderEmptyState, renderSkeletonGrid, setButtonLoading, showToast, todayISO, formatDate } from "./utils.js";
import { validateHabit, displayErrors, clearErrors, hasErrors } from "./validation.js";

renderNavbar();
const currentUser = requireAuth();
const root = qs("#habits-root");
const state = {
  habits: [],
  categories: [],
  search: "",
  category: "All",
  status: "All",
  priority: "All",
  page: 1,
  pageSize: 6
};

const habitModal = () => bootstrap.Modal.getOrCreateInstance(qs("#habit-modal"));
const confirmModal = () => bootstrap.Modal.getOrCreateInstance(qs("#confirm-modal"));

const formData = (form) => Object.fromEntries(new FormData(form).entries());

const filteredHabits = () => state.habits.filter((habit) => {
  const term = state.search.toLowerCase();
  const matchesSearch = [habit.name, habit.description, habit.category].some((value) => value?.toLowerCase().includes(term));
  const matchesCategory = state.category === "All" || habit.category === state.category;
  const matchesStatus = state.status === "All" || habit.status === state.status;
  const matchesPriority = state.priority === "All" || habit.priority === state.priority;
  return matchesSearch && matchesCategory && matchesStatus && matchesPriority;
});

const buildToolbar = () => {
  const wrap = createEl("div", { className: "activity-panel mb-4" });
  const row = createEl("div", { className: "row g-3 align-items-end" });
  const searchCol = createEl("div", { className: "col-lg-4" });
  searchCol.appendChild(createEl("label", { className: "form-label", text: "Search Habits", attrs: { for: "search-habits" } }));
  searchCol.appendChild(createEl("input", { className: "form-control", attrs: { id: "search-habits", type: "search", placeholder: "Search by name, description, category", value: state.search } }));

  const categoryCol = createEl("div", { className: "col-sm-6 col-lg-2" });
  categoryCol.appendChild(createEl("label", { className: "form-label", text: "Category", attrs: { for: "filter-category" } }));
  const category = createEl("select", { className: "form-select", attrs: { id: "filter-category" } });
  ["All", ...state.categories.map((item) => item.name)].forEach((name) => {
    category.appendChild(createEl("option", { text: name, attrs: { value: name, selected: state.category === name ? "selected" : null } }));
  });
  categoryCol.appendChild(category);

  const statusCol = createEl("div", { className: "col-sm-6 col-lg-2" });
  statusCol.appendChild(createEl("label", { className: "form-label", text: "Status", attrs: { for: "filter-status" } }));
  const status = createEl("select", { className: "form-select", attrs: { id: "filter-status" } });
  ["All", "Pending", "Completed"].forEach((name) => status.appendChild(createEl("option", { text: name, attrs: { value: name, selected: state.status === name ? "selected" : null } })));
  statusCol.appendChild(status);

  const priorityCol = createEl("div", { className: "col-sm-6 col-lg-2" });
  priorityCol.appendChild(createEl("label", { className: "form-label", text: "Priority", attrs: { for: "filter-priority" } }));
  const priority = createEl("select", { className: "form-select", attrs: { id: "filter-priority" } });
  ["All", "High", "Medium", "Low"].forEach((name) => priority.appendChild(createEl("option", { text: name, attrs: { value: name, selected: state.priority === name ? "selected" : null } })));
  priorityCol.appendChild(priority);

  const addCol = createEl("div", { className: "col-sm-6 col-lg-2 d-grid gap-2" });
  const favorites = createEl("button", { className: "btn btn-outline-primary", attrs: { type: "button", "data-bs-toggle": "offcanvas", "data-bs-target": "#favorites-offcanvas", "aria-controls": "favorites-offcanvas" } });
  favorites.appendChild(createEl("i", { className: "bi bi-star me-2" }));
  favorites.appendChild(document.createTextNode("Favorites"));
  const add = createEl("button", { className: "btn btn-primary", attrs: { type: "button", id: "add-habit-btn" } });
  add.appendChild(createEl("i", { className: "bi bi-plus-lg me-2" }));
  add.appendChild(document.createTextNode("Add Habit"));
  addCol.appendChild(favorites);
  addCol.appendChild(add);

  row.appendChild(searchCol);
  row.appendChild(categoryCol);
  row.appendChild(statusCol);
  row.appendChild(priorityCol);
  row.appendChild(addCol);
  wrap.appendChild(row);
  return wrap;
};

const habitCard = (habit) => {
  const col = createEl("div", { className: "col-md-6 col-xl-4" });
  const card = createEl("article", { className: "habit-card", dataset: { habitId: habit.id } });
  const top = createEl("div", { className: "d-flex justify-content-between gap-3 mb-2" });
  const titleWrap = createEl("div");
  titleWrap.appendChild(createEl("h2", { className: "h5 fw-bold mb-1", text: habit.name }));
  titleWrap.appendChild(createEl("span", { className: "badge text-bg-light", text: habit.category }));
  const fav = createEl("button", { className: `btn btn-sm btn-link ${habit.favorite ? "favorite-active" : "text-secondary"}`, attrs: { type: "button", title: "Favorite" }, dataset: { action: "favorite", id: habit.id } });
  fav.appendChild(createEl("i", { className: `bi ${habit.favorite ? "bi-star-fill" : "bi-star"}` }));
  top.appendChild(titleWrap);
  top.appendChild(fav);
  card.appendChild(top);
  card.appendChild(createEl("p", { className: "text-secondary", text: habit.description }));
  const badges = createEl("div", { className: "d-flex flex-wrap gap-2 mb-3" });
  badges.appendChild(createEl("span", { className: `badge priority-${habit.priority.toLowerCase()}`, text: habit.priority }));
  badges.appendChild(createEl("span", { className: `badge ${habit.status === "Completed" ? "text-bg-success" : "text-bg-warning"}`, text: habit.status }));
  badges.appendChild(createEl("span", { className: "badge text-bg-info", text: `${habit.streak || 0} day streak` }));
  card.appendChild(badges);
  const meta = createEl("div", { className: "small text-secondary mb-3" });
  meta.appendChild(createEl("div", { text: `Target: ${habit.targetDays} days` }));
  meta.appendChild(createEl("div", { text: `Reminder: ${habit.reminderTime}` }));
  meta.appendChild(createEl("div", { text: `Started: ${formatDate(habit.startDate)}` }));
  card.appendChild(meta);
  const progress = Math.min(100, Math.round(((habit.streak || 0) / Number(habit.targetDays)) * 100));
  const bar = createEl("div", { className: "progress mb-3", attrs: { role: "progressbar", "aria-valuenow": progress, "aria-valuemin": "0", "aria-valuemax": "100" } });
  bar.appendChild(createEl("div", { className: "progress-bar", attrs: { style: `width:${progress}%` }, text: `${progress}%` }));
  card.appendChild(bar);
  const actions = createEl("div", { className: "habit-actions d-flex justify-content-end gap-2" });
  [
    ["complete", habit.status === "Completed" ? "bi-arrow-counterclockwise" : "bi-check2", "btn-outline-success", habit.status === "Completed" ? "Mark pending" : "Mark complete"],
    ["edit", "bi-pencil", "btn-outline-primary", "Edit"],
    ["delete", "bi-trash", "btn-outline-danger", "Delete"]
  ].forEach(([action, icon, klass, title]) => {
    const button = createEl("button", { className: `btn btn-sm ${klass}`, attrs: { type: "button", title }, dataset: { action, id: habit.id } });
    button.appendChild(createEl("i", { className: `bi ${icon}` }));
    actions.appendChild(button);
  });
  card.appendChild(actions);
  col.appendChild(card);
  return col;
};

const renderPagination = (totalItems) => {
  const pages = Math.ceil(totalItems / state.pageSize);
  const nav = createEl("nav", { attrs: { "aria-label": "Habits pagination" } });
  const list = createEl("ul", { className: "pagination justify-content-center mt-4" });
  Array.from({ length: pages }).forEach((_, index) => {
    const page = index + 1;
    const item = createEl("li", { className: `page-item ${page === state.page ? "active" : ""}` });
    const button = createEl("button", { className: "page-link", text: String(page), attrs: { type: "button" }, dataset: { page } });
    item.appendChild(button);
    list.appendChild(item);
  });
  nav.appendChild(list);
  return pages > 1 ? nav : createEl("div");
};

const renderHabits = () => {
  const fragment = document.createDocumentFragment();
  const header = createEl("div", { className: "app-hero mb-4" });
  header.appendChild(createEl("p", { className: "text-white-75 mb-1", text: "Habit Management" }));
  header.appendChild(createEl("h1", { className: "display-6 fw-bold", text: "Build routines that last" }));
  header.appendChild(createEl("p", { className: "text-white-75 mb-0", text: "Keep today's routines clear, current, and ready for the next win." }));
  fragment.appendChild(header);
  fragment.appendChild(buildToolbar());

  const results = filteredHabits();
  if (!state.habits.length) {
    fragment.appendChild(renderEmptyState({ icon: "bi-plus-circle", title: "No habits yet", message: "Create your first habit to start tracking daily progress.", actionText: "Add Habit", actionId: "empty-add-habit" }));
  } else if (!results.length) {
    fragment.appendChild(renderEmptyState({ icon: "bi-search", title: "No Results Found", message: "Try another search term or adjust your filters." }));
  } else {
    const start = (state.page - 1) * state.pageSize;
    const pageItems = results.slice(start, start + state.pageSize);
    const row = createEl("div", { className: "row g-3" });
    pageItems.forEach((habit) => row.appendChild(habitCard(habit)));
    fragment.appendChild(row);
    fragment.appendChild(renderPagination(results.length));
  }
  root.replaceChildren(fragment);
  renderFavoritesOffcanvas();
};

const renderFavoritesOffcanvas = () => {
  const list = qs("#favorites-list");
  if (!list) return;
  const favorites = state.habits.filter((habit) => habit.favorite);
  if (!favorites.length) {
    list.replaceChildren(createEl("p", { className: "text-secondary", text: "No favorite habits yet." }));
    return;
  }
  const group = createEl("div", { className: "list-group list-group-flush" });
  favorites.forEach((habit) => {
    const item = createEl("div", { className: "list-group-item px-0 bg-transparent" });
    item.appendChild(createEl("div", { className: "fw-semibold", text: habit.name }));
    item.appendChild(createEl("div", { className: "small text-secondary", text: `${habit.category} - ${habit.streak || 0} day streak` }));
    group.appendChild(item);
  });
  list.replaceChildren(group);
};

const syncFavoriteStorage = () => {
  setFavoriteHabits(state.habits.filter((habit) => habit.favorite).map((habit) => habit.id));
};

const openHabitForm = (habit = null) => {
  const form = qs("#habit-form");
  clearErrors(form);
  qs("#habit-modal-title").textContent = habit ? "Edit Habit" : "Add Habit";
  form.elements.habitId.value = habit?.id || "";
  form.elements.name.value = habit?.name || "";
  form.elements.description.value = habit?.description || "";
  form.elements.priority.value = habit?.priority || "";
  form.elements.targetDays.value = habit?.targetDays || "";
  form.elements.reminderTime.value = habit?.reminderTime || "";
  form.elements.startDate.value = habit?.startDate || todayISO();
  form.elements.status.value = habit?.status || "Pending";
  form.elements.category.value = habit?.category || "";
  habitModal().show();
};

const populateCategories = () => {
  const select = qs("#category");
  select.replaceChildren(createEl("option", { text: "Choose category", attrs: { value: "" } }));
  state.categories.forEach((category) => select.appendChild(createEl("option", { text: category.name, attrs: { value: category.name } })));
};

const loadData = async () => {
  root.replaceChildren(renderSkeletonGrid());
  try {
    const [habits, categories] = await Promise.all([api.getHabits(currentUser.id), api.getCategories()]);
    const favoriteIds = getFavoriteHabits();
    state.habits = habits.map((habit) => ({ ...habit, favorite: habit.favorite || favoriteIds.includes(habit.id) }));
    state.categories = categories;
    populateCategories();
    renderHabits();
  } catch (error) {
    root.replaceChildren(createEl("div", { className: "alert alert-danger", text: error.message }));
    showToast(error.message, "danger");
  }
};

root.addEventListener("input", (event) => {
  if (event.target.id === "search-habits") {
    state.search = event.target.value;
    state.page = 1;
    renderHabits();
  }
});

root.addEventListener("change", (event) => {
  if (event.target.id === "filter-category") state.category = event.target.value;
  if (event.target.id === "filter-status") state.status = event.target.value;
  if (event.target.id === "filter-priority") state.priority = event.target.value;
  state.page = 1;
  renderHabits();
});

root.addEventListener("click", async (event) => {
  const pageButton = event.target.closest("[data-page]");
  if (pageButton) {
    state.page = Number(pageButton.dataset.page);
    renderHabits();
    return;
  }
  if (event.target.closest("#add-habit-btn") || event.target.closest("#empty-add-habit")) {
    openHabitForm();
    return;
  }
  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;
  const id = actionButton.dataset.id;
  const habit = state.habits.find((item) => String(item.id) === String(id));
  const action = actionButton.dataset.action;

  if (action === "edit") openHabitForm(habit);
  if (action === "favorite") {
    try {
      const updated = await api.updateHabit(id, { favorite: !habit.favorite });
      state.habits = state.habits.map((item) => String(item.id) === String(id) ? { ...item, ...updated } : item);
      syncFavoriteStorage();
      renderHabits();
      showToast(updated.favorite ? "Habit added to favorites." : "Habit removed from favorites.", "primary");
    } catch (error) {
      showToast(error.message, "danger");
    }
  }
  if (action === "complete") {
    const nextStatus = habit.status === "Completed" ? "Pending" : "Completed";
    const nextStreak = nextStatus === "Completed" ? Number(habit.streak || 0) + 1 : Math.max(0, Number(habit.streak || 0) - 1);
    try {
      const updated = await api.updateHabit(id, { status: nextStatus, streak: nextStreak, lastCompletedDate: nextStatus === "Completed" ? todayISO() : "" });
      state.habits = state.habits.map((item) => String(item.id) === String(id) ? { ...item, ...updated } : item);
      renderHabits();
      showToast(nextStatus === "Completed" ? "Habit marked complete." : "Habit moved to pending.", "success");
    } catch (error) {
      showToast(error.message, "danger");
    }
  }
  if (action === "delete") {
    qs("#confirm-message").textContent = `Delete "${habit.name}"? This cannot be undone.`;
    qs("#confirm-action").dataset.id = id;
    confirmModal().show();
  }
});

qs("#habit-form").addEventListener("input", (event) => {
  const form = event.currentTarget;
  displayErrors(form, validateHabit(formData(form), state.categories));
});

qs("#habit-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = formData(form);
  const errors = validateHabit(data, state.categories);
  displayErrors(form, errors);
  if (hasErrors(errors)) return;
  const button = form.querySelector("button[type='submit']");
  setButtonLoading(button, true);
  const payload = {
    userId: currentUser.id,
    name: data.name.trim(),
    description: data.description.trim(),
    category: data.category,
    priority: data.priority,
    targetDays: Number(data.targetDays),
    reminderTime: data.reminderTime,
    startDate: data.startDate,
    status: data.status,
    favorite: false,
    streak: data.status === "Completed" ? 1 : 0,
    createdDate: new Date().toISOString()
  };

  try {
    if (data.habitId) {
      const previous = state.habits.find((item) => String(item.id) === String(data.habitId));
      const updated = await api.updateHabit(data.habitId, { ...payload, favorite: previous.favorite, streak: previous.streak, createdDate: previous.createdDate });
      state.habits = state.habits.map((habit) => String(habit.id) === String(data.habitId) ? { ...habit, ...updated } : habit);
      showToast("Habit updated successfully.", "success");
    } else {
      const created = await api.createHabit(payload);
      state.habits = [created, ...state.habits];
      showToast("Habit added successfully.", "success");
    }
    habitModal().hide();
    renderHabits();
  } catch (error) {
    showToast(error.message, "danger");
  } finally {
    setButtonLoading(button, false);
  }
});

qs("#confirm-action").addEventListener("click", async (event) => {
  const id = event.currentTarget.dataset.id;
  try {
    await api.deleteHabit(id);
    state.habits = state.habits.filter((habit) => String(habit.id) !== String(id));
    syncFavoriteStorage();
    confirmModal().hide();
    renderHabits();
    showToast("Habit deleted successfully.", "success");
  } catch (error) {
    showToast(error.message, "danger");
  }
});

loadData();
