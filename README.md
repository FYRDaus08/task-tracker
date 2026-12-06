# TaskTrack – Task Progress Tracker

**Course:** IMS566 Advanced Web Design Development and Content Management (Individual Project)

## Project description
TaskTrack is a small web application prototype for tracking task progress. After logging in, users see a dashboard with summary figures and charts, and can browse tasks, projects and team members. It is a front-end only prototype: there is no server or database. Data is read from JSON files in the `data/` folder using `fetch()`.

## Live website
`https://YOUR-USERNAME.github.io/ims566-task-tracker/`

## Features
- **Authentication:** login and register pages with validation and error feedback (invalid username/password, empty fields, password mismatch, duplicate username). Credentials are simulated (hardcoded in `data/users.json`).
- **Navigation:** one responsive Bootstrap navbar and footer shared by every page (collapses to a menu button on mobile), with a user menu and logout.
- **Dashboard:** summary tiles (total, % completed, in progress, overdue), a doughnut chart (tasks by status, click a slice to open the filtered task list), a stacked bar chart (tasks per project by status) and an upcoming-deadlines list.
- **Data pages (3 datasets):**
  - *Tasks* – table with search, filters (status, priority, project), sorting, overdue highlighting, and an "Add task" form (saved in the browser's localStorage).
  - *Projects* – cards with progress bars calculated from tasks, plus a schedule table.
  - *Team* – members with role, email and workload.
- **Content management:** structured JSON data, page titles and meta description/keywords/Open Graph tags on every page, semantic HTML (`header`, `main`, `section`, `footer`), headings in order.
- **Responsive:** tested for desktop and mobile widths in Google Chrome.

## How to test the login
| Username | Password |
|---|---|
| `student` | `ims566` |
| `lecturer` | `lecturer123` |

Other checks: a wrong password or unknown username shows an error message; leaving fields empty shows validation; the **Register** tab creates a new account (stored in your browser only); opening an inner page (e.g. `dashboard.html`) without logging in redirects to the login page.

> These passwords are demo data in a public repository. They protect nothing; this project simulates authentication as allowed by the assignment guideline.

## Frameworks / libraries used
- [Bootstrap 5.3](https://getbootstrap.com/) – layout, components, responsive grid
- [Bootstrap Icons](https://icons.getbootstrap.com/)
- [Chart.js 4](https://www.chartjs.org/) – charts
- Vanilla JavaScript (ES6), HTML5, CSS3

## Project structure
```
index.html            Login / register page
dashboard.html        Dashboard with charts
tasks.html            Tasks data page
projects.html         Projects data page
team.html             Team data page
css/style.css         Custom styles
js/data.js            Loads JSON data, shared helpers
js/auth.js            Simulated login / register / session
js/layout.js          Shared navbar and footer
js/login.js, dashboard.js, tasks.js, projects.js, team.js   Page logic
data/*.json           users, projects, tasks datasets
```

## Run locally
Opening the HTML files directly (`file://`) will not work, because Chrome blocks `fetch()` of local JSON. Use a local server instead, for example the VS Code **Live Server** extension (right-click `index.html` → *Open with Live Server*), or visit the GitHub Pages link.

## Deploy on GitHub Pages
Repository → **Settings → Pages** → Source: *Deploy from a branch* → Branch: `main`, folder `/ (root)` → Save.
