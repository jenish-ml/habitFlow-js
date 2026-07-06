import { api } from "./api.js";
import { renderNavbar } from "./navbar.js";
import { createEl, requireAuth, renderSkeletonGrid, quoteOfDay, formatDate, showToast } from "./utils.js";

renderNavbar();
const currentUser = requireAuth();
const root = document.querySelector("#dashboard-root");

const statCard = (label, value, icon, color = "primary") => {
  const card = createEl("div", { className: "stat-card h-100" });
  const top = createEl("div", { className: "d-flex justify-content-between align-items-start" });
  top.appendChild(createEl("div", { className: "text-secondary", text: label }));
  top.appendChild(createEl("div", { className: "stat-icon" }));
  top.lastChild.appendChild(createEl("i", { className: `bi ${icon}` }));
  card.appendChild(top);
  card.appendChild(createEl("div", { className: `display-6 fw-bold mt-3 text-${color}`, text: String(value) }));
  return card;
};

const renderDashboard = (habits) => {
  const total = habits.length;
  const completed = habits.filter((habit) => habit.status === "Completed").length;
  const pending = total - completed;
  const longestStreak = Math.max(0, ...habits.map((habit) => Number(habit.streak) || 0));
  const progress = total ? Math.round((completed / total) * 100) : 0;
  const recent = habits.slice(0, 5);

  const fragment = document.createDocumentFragment();
  const hero = createEl("section", { className: "app-hero mb-4" });
  const heroRow = createEl("div", { className: "row align-items-center g-3" });
  const copy = createEl("div", { className: "col-lg-8" });
  copy.appendChild(createEl("p", { className: "mb-1 text-white-75", text: "Dashboard" }));
  copy.appendChild(createEl("h1", { className: "display-6 fw-bold", text: `Welcome, ${currentUser.fullName}` }));
  copy.appendChild(createEl("p", { className: "mb-0 text-white-75", text: quoteOfDay() }));
  const progressBox = createEl("div", { className: "col-lg-4" });
  progressBox.appendChild(createEl("div", { className: "fw-semibold mb-2", text: "Today's Progress" }));
  const progressOuter = createEl("div", { className: "progress", attrs: { role: "progressbar", "aria-valuenow": progress, "aria-valuemin": "0", "aria-valuemax": "100" } });
  progressOuter.appendChild(createEl("div", { className: "progress-bar bg-light text-primary fw-bold", attrs: { style: `width:${progress}%` }, text: `${progress}%` }));
  progressBox.appendChild(progressOuter);
  heroRow.appendChild(copy);
  heroRow.appendChild(progressBox);
  hero.appendChild(heroRow);
  fragment.appendChild(hero);

  const stats = createEl("div", { className: "row g-3 mb-4" });
  [
    ["Total Habits", total, "bi-list-check", "primary"],
    ["Completed Habits", completed, "bi-check2-circle", "success"],
    ["Pending Habits", pending, "bi-hourglass-split", "warning"],
    ["Longest Streak", longestStreak, "bi-fire", "danger"]
  ].forEach(([label, value, icon, color]) => {
    const col = createEl("div", { className: "col-sm-6 col-xl-3" });
    col.appendChild(statCard(label, value, icon, color));
    stats.appendChild(col);
  });
  fragment.appendChild(stats);

  const quoteAccordion = createEl("div", { className: "accordion mb-4", attrs: { id: "quoteAccordion" } });
  const accordionItem = createEl("div", { className: "accordion-item" });
  const accordionHeader = createEl("h2", { className: "accordion-header" });
  const accordionButton = createEl("button", {
    className: "accordion-button",
    text: "Motivational Quote",
    attrs: { type: "button", "data-bs-toggle": "collapse", "data-bs-target": "#quotePanel", "aria-expanded": "true", "aria-controls": "quotePanel" }
  });
  accordionHeader.appendChild(accordionButton);
  const accordionCollapse = createEl("div", { className: "accordion-collapse collapse show", attrs: { id: "quotePanel", "data-bs-parent": "#quoteAccordion" } });
  accordionCollapse.appendChild(createEl("div", { className: "accordion-body", text: quoteOfDay() }));
  accordionItem.appendChild(accordionHeader);
  accordionItem.appendChild(accordionCollapse);
  quoteAccordion.appendChild(accordionItem);
  fragment.appendChild(quoteAccordion);

  const row = createEl("div", { className: "row g-4" });
  const weeklyCol = createEl("div", { className: "col-lg-7" });
  const weekly = createEl("div", { className: "activity-panel h-100" });
  weekly.appendChild(createEl("h2", { className: "h5 fw-bold", text: "Weekly Progress" }));
  ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].forEach((day, index) => {
    const value = total ? Math.min(100, Math.max(10, progress + (index - 3) * 6)) : 0;
    const line = createEl("div", { className: "mb-3" });
    line.appendChild(createEl("div", { className: "d-flex justify-content-between small mb-1", children: [
      createEl("span", { text: day }),
      createEl("span", { text: `${value}%` })
    ] }));
    const bar = createEl("div", { className: "progress", attrs: { role: "progressbar", "aria-valuenow": value, "aria-valuemin": "0", "aria-valuemax": "100" } });
    bar.appendChild(createEl("div", { className: "progress-bar", attrs: { style: `width:${value}%` } }));
    line.appendChild(bar);
    weekly.appendChild(line);
  });
  weeklyCol.appendChild(weekly);

  const activityCol = createEl("div", { className: "col-lg-5" });
  const activity = createEl("div", { className: "activity-panel h-100" });
  activity.appendChild(createEl("h2", { className: "h5 fw-bold", text: "Recent Activity" }));
  if (!recent.length) {
    activity.appendChild(createEl("p", { className: "text-secondary mb-0", text: "No habit activity yet. Add your first habit to begin." }));
  } else {
    const list = createEl("div", { className: "list-group list-group-flush" });
    recent.forEach((habit) => {
      const item = createEl("div", { className: "list-group-item px-0 bg-transparent" });
      item.appendChild(createEl("div", { className: "fw-semibold", text: habit.name }));
      item.appendChild(createEl("div", { className: "small text-secondary", text: `${habit.status} - ${formatDate(habit.createdDate)}` }));
      list.appendChild(item);
    });
    activity.appendChild(list);
  }
  activityCol.appendChild(activity);
  row.appendChild(weeklyCol);
  row.appendChild(activityCol);
  fragment.appendChild(row);

  root.replaceChildren(fragment);
};

const init = async () => {
  root.replaceChildren(renderSkeletonGrid(4));
  try {
    const habits = await api.getHabits(currentUser.id);
    renderDashboard(habits);
  } catch (error) {
    root.replaceChildren(createEl("div", { className: "alert alert-danger", text: error.message }));
    showToast(error.message, "danger");
  }
};

init();
