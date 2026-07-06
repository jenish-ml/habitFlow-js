# Habit Flow

Habit Flow is a responsive habit tracker built with HTML5, CSS3, Bootstrap 5, JavaScript ES6 modules, Fetch API, LocalStorage, and JSON Server.

## Features

- Responsive Bootstrap navbar with login-aware navigation
- Register and login pages with JavaScript-only validation
- Dashboard with stats, progress, motivational quote, and recent activity
- Habit CRUD with JSON Server using GET, POST, PATCH, and DELETE
- Live search plus combined category, status, and priority filters
- Dark mode, favorites, streak counter, editable profile, toasts, modals, skeleton loading, pagination, and empty states
- LocalStorage for current user, dark mode, favorites, and preferences

## Demo Login

- Email: `demo@habitflow.com`
- Password: `Demo@1234`

## Setup

Install Node.js first if it is not already available on your machine.

```bash
npm install
npm run server
```

JSON Server runs at:

```text
http://localhost:3000
```

Open the app with a local static server. For example:

```bash
npm run app
```

Then visit:

```text
http://localhost:5500
```

## Project Structure

```text
HabitFlow/
|-- index.html
|-- login.html
|-- register.html
|-- dashboard.html
|-- habits.html
|-- profile.html
|-- 404.html
|-- css/
|   `-- styles.css
|-- js/
|   |-- api.js
|   |-- auth.js
|   |-- dashboard.js
|   |-- habits.js
|   |-- main.js
|   |-- navbar.js
|   |-- profile.js
|   |-- storage.js
|   |-- utils.js
|   `-- validation.js
|-- assets/
|-- db.json
|-- package.json
`-- README.md
```

## Notes

- Do not use HTML `required` attributes; all validation is handled in JavaScript.
- Keep JSON Server running while using authentication, dashboard, profile, and habit CRUD.
- User passwords are stored in `db.json` for evaluation simplicity only. A production backend would hash passwords server-side.
