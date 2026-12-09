# 🧬 GeneCare – Genetic Counseling Management System

GeneCare is a web-based management system designed to organize genetic counseling workflows by connecting patients, counselors, and administrators through a centralized platform.

The application supports appointment scheduling, patient records, family history management, genetic report handling, consultations, and follow-up tracking.

## 🌐 Live

[https://gene-care-steel.vercel.app/](https://gene-care-steel.vercel.app/)

## ✨ Features

### 👤 Role-Based Access
- Separate dashboards for Patients, Counselors, and Administrators.
- JWT-based authentication.
- Protected routes and role-based authorization.

### 📅 Appointment Management
- View counselor appointment availability.
- Book appointments with counselors.
- Track appointment status.
- Request rescheduling and cancel appointments.
- Counselor-side appointment management.

### 👨‍👩‍👧 Family History & Family Tree
- Add and manage family member records.
- Maintain patient family history.
- Visualize family relationships using an interactive family tree.

### 📄 Genetic Report Management
- Upload genetic reports.
- View and download report files.
- Counselor review workflow.
- Add counselor notes and track review status.

### 🩺 Consultation & Follow-Up
- Manage patient consultations.
- Create follow-up schedules.
- Track follow-up status and notes.

### 📊 Administration
- Manage patients and counselors.
- Monitor appointments and users.
- View administrative analytics.

### 🔔 Notifications
- Patient notification management.
- Appointment and follow-up related updates.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling & UI | CSS, Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Data Visualization | Recharts |
| Family Tree | @xyflow/react |
| File Uploads | Multer |
| API Communication | Axios |

## 🏗️ Project Structure

```text
GeneCare/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       ├── services/
│       └── styles/
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── uploads/
│   └── server.js
│
├── .env.example
├── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

Install the following before running the project:

- Node.js
- npm
- MongoDB (local installation or MongoDB Atlas account)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Ashken007/GeneCare.git
cd GeneCare
```

### 2. Install Dependencies

Install root dependencies:

```bash
npm install
```

Install backend dependencies:

```bash
cd server
npm install
cd ..
```

Install frontend dependencies:

```bash
cd client
npm install
cd ..
```

### 3. Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
PORT=5000
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

For the frontend, configure `client/.env`:

```env
VITE_API_URL=http://localhost:5000
```

Use your own secure JWT secret and database connection string. Do not commit `.env` files or real credentials.

### 4. Run the Application

From the project root:

```bash
npm run dev
```

This starts the frontend and backend development servers.

Frontend:

```text
http://localhost:5173
```

Backend:

```text
http://localhost:5000
```

Backend health check:

```text
http://localhost:5000/api/health
```

### 5. Seed Demo Data (Optional)

The project includes a demo seed script.

Run from the project root:

```bash
npm run seed
```

The script creates fictional demo users and related records for testing. Use demo accounts only in development environments.

## 🔐 Authentication & Authorization

- JWT tokens are used for authenticated API requests.
- Passwords are handled using bcryptjs.
- Protected endpoints validate user authentication.
- Role-based middleware controls access to authorized operations.

## 📡 Main API Modules

| Endpoint | Purpose |
|---|---|
| `/api/auth` | Registration and login |
| `/api/patients` | Patient management |
| `/api/counselors` | Counselor management |
| `/api/appointments` | Appointment scheduling |
| `/api/family-members` | Family member records |
| `/api/family-tree` | Family tree data |
| `/api/reports` | Genetic report management |
| `/api/consultations` | Consultation management |
| `/api/follow-ups` | Follow-up scheduling |
| `/api/notifications` | Notifications |
| `/api/admin` | Administrative operations |

## 🎯 Project Objective

GeneCare aims to simplify genetic counseling center operations by bringing patient information, appointment workflows, family history, reports, and follow-up activities into one organized system.

## 👨‍💻 Developer

**Ashken R**

B.Tech – Information Technology  
SRM Easwari Engineering College

- GitHub: [Ashken007](https://github.com/Ashken007)
- LinkedIn: [Ashken R](https://www.linkedin.com/in/ashken-r-1aaa8b336/)

---

⭐ If you find this project interesting, consider giving it a star!
