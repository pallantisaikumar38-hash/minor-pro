# Student Task Management System (STMS)

A fully featured, full-stack MERN application for managing student tasks, academic deadlines, and overall student progress. Designed with a modern, responsive user interface, real-time alerts, dynamic charts, and an administrative hub.

## 🚀 Key Features

### 👤 Student Features
- **Student Profile Enrollment**: Complete registration with custom fields (Major, Academic Year, Phone).
- **Interactive Planner**: Dynamic search, filter by priority or category, sort by due date, and quick status toggles.
- **Dynamic Stats Board**: Visual indicators for total, pending, and completed workloads.
- **Academic Calendar Grid**: Month-to-month grid matching tasks on their exact due dates, featuring color-coded priority dots and a details side panel.
- **Dynamic Notifications**: Real-time alarm bell computing upcoming (due in 24 hrs) and overdue tasks dynamically.
- **Profile Customs**: Personalized avatar picker utilizing Dicebear vectors or custom URLs.
- **Data Export Suite**: Instant client-side download to CSV spreadsheets, formal text summary report files, or direct PDF generation via the custom print stylesheet.

### 🛡️ Administrative Controls
- **Global Overview**: Key metrics (total students, total tasks, aggregate completion rates).
- **Advanced Visualizations**: Detailed task breakdowns by Category and Priority.
- **Student Leaderboard**: Sortable ranking registry showcasing student effort and task completion ratios.
- **Student Registry Table**: Searchable user list with active cascade-deregister actions.
- **Global Tasks Audit**: Global directory tracking all student-assigned tasks.
- **Safety Dialogs**: Integrated warning overlays to prevent accidental deletion.

---

## 🛠️ Dual-Engine Database Architecture (Production-Ready)
To avoid setup errors or blank startup crashes, the backend features a robust **Dual-Engine Database Layer**:
1. **Mongoose Mode (Default)**: Automatically connects to your MongoDB cluster if the `MONGODB_URI` environment variable is configured.
2. **Local DB Fallback**: If no connection URI is present, it seamlessly delegates data storage to a persistent local file `/data/db.json` inside the container. This guarantees that **the application works instantly out-of-the-box in preview mode** while remaining 100% ready for production deployment with real MongoDB.

---

## 📂 Project Structure

```bash
├── data/                      # Local JSON DB folder (fallback)
│   └── db.json                # Persistent fallback storage
├── server/                    # Backend modular code
│   ├── db.ts                  # Unified Database Service layer (Mongoose/File fallback)
│   └── middleware.ts          # JWT Authentication and Admin validation gates
├── src/                       # Frontend React (Vite)
│   ├── api.ts                 # Axios instance with request auth interceptor
│   ├── App.tsx                # Central Router & state controller
│   ├── types.ts               # Shared TypeScript typings
│   ├── main.tsx               # Client entry
│   ├── index.css              # Custom styling & Print Media stylesheet
│   └── components/            # Reusable sub-components
│       ├── AdminPanel.tsx     # Full administrative module and leaderboards
│       ├── AuthPage.tsx       # Secure togglable sign-in/registration forms
│       ├── CalendarView.tsx   # Interactive full-month academic planner
│       ├── CircularProgressBar.tsx # Smooth SVG circular metrics
│       ├── DashboardHome.tsx  # Student metrics summary & Recharts Category bars
│       ├── ExportButtons.tsx  # Format downloads (CSV, PDF, Report)
│       ├── Header.tsx         # Responsive header, Theme Toggle, Alerts bell
│       ├── NotificationsDropdown.tsx # Dynamic alert rules engine
│       ├── Sidebar.tsx        # Responsive navigation rail & Logout trigger
│       └── TaskModal.tsx      # Add/Edit task modal inputs
├── server.ts                  # Unified Express full-stack entry-point
├── tsconfig.json              # TypeScript compilation setup
├── vite.config.ts             # Vite server bundling configs
└── package.json               # Scripts & dependencies
```

---

## ⚙️ Environment Variables
Configure these variables in your environment secrets or create a `.env` file:

```env
# Server Ingress Port (Default: 3000)
PORT=3000

# MongoDB Connection String (Optional, falls back to local file)
MONGODB_URI="mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/stms?retryWrites=true&w=majority"

# JWT Secret Key (Default: stms_secret_key_123)
JWT_SECRET="your_secure_random_jwt_secret_token"
```

---

## 🔑 Administrator Credentials
The application automatically seeds a secure default administrator account on initial startup:
- **Email**: `admin@stms.com`
- **Password**: `admin123`

---

## 🛠️ Installation & Setup

1. **Clone the project & Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run in Development mode** (spins up Express and hot-mounts Vite middleware on unified port `3000`):
   ```bash
   npm run dev
   ```

3. **Compile and Build for Production** (bundles the frontend React files and compiles the backend into `dist/server.cjs` using `esbuild` to bypass relative import path issues):
   ```bash
   npm run build
   ```

4. **Launch stand-alone Production server**:
   ```bash
   npm run start
   ```

---

## 🧪 REST API Routes Map

### 🔐 Authentication
* `POST /api/auth/register` — Registers a new student. Passes hashed credentials via bcrypt.
* `POST /api/auth/login` — Login endpoint for students and admins. Returns JWT token.

### 📋 Student Tasks
* `GET /api/tasks` — Fetches tasks. Accepts search, filter (category, status, priority), and sort params.
* `POST /api/tasks` — Appends a new academic task to the student checklist.
* `PUT /api/tasks/:id` — Edits task attributes or marks as Completed.
* `DELETE /api/tasks/:id` — Removes task.

### 👤 Profile Settings
* `GET /api/profile` — Retrieves the authenticated student's profile.
* `PUT /api/profile` — Updates profile settings and avatar seeds.

### 🛡️ Administrative registries (Requires Admin Token)
* `GET /api/admin/students` — Retrieves all enrolled students.
* `DELETE /api/admin/students/:id` — Deletes student and cascade-purges all of their tasks.
* `GET /api/admin/tasks` — Fetches global tasks mapped to student metadata.
* `GET /api/admin/analytics` — Computes student completion leaderboard rates and category tallies.
