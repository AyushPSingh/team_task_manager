# Team Task Manager

A full-stack web app where users can create projects, assign tasks, and track progress with role-based access control (Admin/Member).

## Features

- **Authentication** — Signup & Login with JWT
- **Role-Based Access** — Admin and Member roles
- **Project Management** — Create, edit, delete projects (Admin only)
- **Task Management** — Create, assign, update, and delete tasks
- **Dashboard** — Overview with task stats, status breakdown, and overdue tracking
- **Team Management** — Add members to projects

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| Auth | JWT + bcrypt |
| Frontend | Vanilla HTML/CSS/JS |
| Deployment | Railway |

## Setup (Local)

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd team-task-manager

# 2. Install dependencies
npm install

# 3. Create .env file
PORT=5000
MONGO_URI=mongodb://localhost:27017/team-task-manager
JWT_SECRET=your_secret_key

# 4. Start the server
npm start
```

Open `http://localhost:5000` in your browser.

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/auth/users` | List all users |

### Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | List projects |
| POST | `/api/projects` | Create project (Admin) |
| PUT | `/api/projects/:id` | Update project (Admin) |
| DELETE | `/api/projects/:id` | Delete project (Admin) |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List tasks |
| GET | `/api/tasks/dashboard` | Dashboard stats |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

## Role-Based Access

| Feature | Admin | Member |
|---------|-------|--------|
| Create/Edit/Delete Projects | ✅ | ❌ |
| Create Tasks | ✅ | ✅ |
| Edit/Delete Own Tasks | ✅ | ✅ |
| Edit/Delete All Tasks | ✅ | ❌ |
| View Dashboard | ✅ (all tasks) | ✅ (own tasks) |

## Deployment (Railway)

1. Push code to GitHub
2. Go to [railway.app](https://railway.app)
3. New Project → Deploy from GitHub repo
4. Add MongoDB plugin
5. Set environment variables: `JWT_SECRET`, `MONGO_URI` (from MongoDB plugin)
6. Deploy!

## Author

Built for the Team Task Manager assignment.
