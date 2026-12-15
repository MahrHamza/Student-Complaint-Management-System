# Student Complaint Management System

A full-stack web-based Student Complaint Management System developed for the University of Layyah using HTML, CSS, JavaScript, Node.js, Express.js and MongoDB.

The system allows students to register, log in, submit complaints and track their complaint status. Administrators can manage complaints, update their status and provide responses through an interactive dashboard.

## Features

- Student Registration and Login
- Separate Student and Admin Login
- Secure Password Hashing
- Student Dashboard
- Admin Dashboard
- Submit New Complaints
- Complaint Categories and Priority Selection
- Automatic Complaint ID Generation
- Complaint Status Tracking
- Search and Filter Complaints
- Live Complaint Statistics
- Complaints by Category Chart
- Admin Complaint Management
- Update Complaint Status
- University Responses to Students
- Withdraw Pending Complaints
- Delete Complaints (Admin)
- Export Complaints to CSV
- Print Complaint Reports
- Complaint Details Popup
- MongoDB Database Integration
- Express.js REST API
- Session-Based Authentication
- Responsive User Interface

## Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website Structure |
| CSS3 | Styling and Responsive Design |
| JavaScript | Frontend Functionality |
| Node.js | Backend Runtime |
| Express.js | Server and REST API |
| MongoDB | Database |
| Mongoose | Database Management |
| bcryptjs | Password Hashing |
| express-session | Session Management |
| dotenv | Environment Variables |
| Nodemon | Development Server |

## Requirements

- Node.js 18 or newer
- npm
- MongoDB Local Installation or MongoDB Atlas
- Visual Studio Code

## Installation and Setup

**1. Clone the repository**

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

**2. Open the project folder**

```bash
cd student_complaint_management
```

**3. Install dependencies**

```bash
npm install
```

**4. Configure environment variables**

Create a `.env` file in the project root directory and add:

```env
MONGODB_URI=your_mongodb_connection_string
PORT=3000
```

Replace the connection string with your actual MongoDB connection string.

**5. Initialize the database**

```bash
npm run init-db
```

**6. Start the application**

```bash
npm start
```

**7. Open the application**

```text
http://localhost:3000
```

For development with automatic server restarts:

```bash
npm run dev
```

## Admin Login

The database initialization script creates a demo administrator account.

| Field | Details |
|---|---|
| Admin ID | ADMIN |
| Password | admin123 |
| Role | Administrator |

## Complaint Categories

- Academic
- Examination / Results
- Fee / Finance
- Hostel
- Transport
- Library
- Faculty / Staff Behaviour
- Facilities / Cleanliness
- Other

## Complaint Priority

- Low
- Medium
- High

## Complaint Status

- Pending
- In Review
- Resolved
- Rejected

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API status |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/auth/register` | Register student |
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/logout` | User logout |
| GET | `/api/complaints` | Get complaints |
| POST | `/api/complaints` | Submit complaint |
| PUT | `/api/complaints/:id` | Update complaint |
| DELETE | `/api/complaints/:id` | Delete complaint |

## Project Structure

```text
student_complaint_management/
│
├── config/
│   └── db.js
│
├── models/
│   ├── Complaint.js
│   └── User.js
│
├── index.html
├── style.css
├── script.js
├── server.js
├── init.js
├── logo.jpg
├── university.jpg
│
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
└── README.md
```

## How It Works

1. Students create an account using their name, registration number, department and password.
2. Students log in using their registration number and password.
3. Students submit complaints by selecting a category and priority.
4. The system generates a unique complaint ID.
5. Students can view and track their complaints.
6. Administrators log in through the Admin panel.
7. Administrators can view all complaints and manage their status.
8. Administrators can provide responses to students.
9. Students can view university responses through complaint details.
10. Administrators can search, filter, print and export complaint records.

## Database

The application uses MongoDB with Mongoose for storing student accounts and complaint records.

- User Model
- Complaint Model
- Password Hashing
- Session Management

## Important Notes

- A valid MongoDB connection is required to run the application.
- The `.env` file contains private database credentials and should not be uploaded to GitHub.
- The `.gitignore` file excludes `node_modules` and `.env`.
- The demo administrator account is intended for initial testing.
- The application uses Express.js to serve the frontend and backend.

---

**Developed for:** University of Layyah

**Project:** Student Complaint Management System
