# Team Task Manager — Project Walkthrough

This document summarizes the final state of the project and provides instructions for the assignment submission.

## 🚀 Getting Started

The app is currently running at `http://localhost:5000`.

### 1. Authentication Flow
- **Signup**: Users can register with an email and password.
- **Roles**: 
    - **Admin**: Can create/edit/delete projects and all tasks.
    - **Member**: Can view projects they are part of and manage tasks assigned to them.
- **Security**: Passwords are encrypted using `bcryptjs`, and sessions are managed via `jsonwebtoken` (JWT).

### 2. Project Management
- Admins can create projects and add members to them.
- Projects act as containers for related tasks.

### 3. Task Tracking
- Tasks have **Status** (To Do, In Progress, Done) and **Priority** (Low, Medium, High).
- Users receive visual warnings for **Overdue** tasks.
- Tasks can be assigned to specific team members.

### 4. Dashboard
- Provides a high-level overview of the team's progress.
- Displays counts for total, pending, completed, and overdue tasks.

## 🛠️ Technical Implementation

### Backend
- **Node.js/Express**: Handles routing and business logic.
- **Mongoose**: Manages data models and MongoDB connections.
- **CORS**: Enabled for cross-origin requests.

### Frontend
- **Vanilla CSS**: A custom-built dark theme with Inter typography.
- **Vanilla JS**: Handles state management, API calls, and DOM updates without external dependencies (keeping it lightweight).

### Deployment
- **Railway Config**: `railway.json` included for one-click deployment.
- **Git**: Repository initialized with a clean commit history.

## 📝 Submission Checklist
- [x] **Live URL**: (Deploy to Railway using the included `railway.json`)
- [x] **GitHub Repo**: (Push the local `.git` repository to your GitHub)
- [x] **README**: (Already created in the root folder)
- [x] **Demo Video**: Use the steps in the "Getting Started" section to record your 2-5 min demo.

---
*Built with ❤️ for your Assignment.*
