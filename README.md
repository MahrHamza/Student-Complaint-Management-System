Student Complaint Management System — University of Layyah
A responsive full-stack Student Complaint Management System developed using HTML, CSS, JavaScript, Node.js, Express.js and MongoDB. It allows students to register, log in, submit complaints, track complaint status and view university responses. Administrators can manage complaints, update their status, respond to students and export complaint records.
Features
- Responsive Student Complaint Management Dashboard
- Student Registration and Login
- Separate Student and Admin Login
- Password Hashing using bcryptjs
- Student Profile Information (Name, Registration Number and Department)
- Submit New Complaints
- Complaint Categories and Priority Selection
- Automatic Complaint ID Generation
- Unique Complaint Tracking
- Live Complaint Status Tracking
- Complaint Status Management (Pending, In Review, Resolved, Rejected)
- Admin Dashboard with Complaint Statistics
- Complaints by Category Chart
- Recent Complaints Display
- Search and Filter Complaints
- University Response to Student Complaints
- Students Can Withdraw Pending Complaints
- Admin Can Update and Delete Complaints
- Export Complaints to CSV
- Print Complaint Reports
- Complaint Details Popup
- MongoDB Database Integration
- Express.js REST API
- Session-Based Authentication
Technologies Used
Technology	Purpose
HTML5	Website Structure
CSS3	Styling and Responsive Design
JavaScript	Frontend Functionality
Node.js	Backend Runtime
Express.js	Server and REST API
MongoDB	Database
Mongoose	Database Modeling
bcryptjs	Password Hashing
express-session	User Sessions
dotenv	Environment Variables
Nodemon	Development Server
Requirements
- Node.js (LTS)
- npm
- MongoDB Local Installation or MongoDB Atlas Account
- Visual Studio Code
Run it in VS Code / Windows
1. Extract the ZIP file.
2. Open the student_complaint_management folder in VS Code.
3. Open Terminal → New Terminal.
4. Install dependencies:
npm install


5. Create a .env file by copying .env.example.
6. Add your MongoDB connection string:
MONGODB_URI=your_mongodb_connection_string
PORT=3000


7. Initialize the database:
npm run init-db


8. Start the application:
npm start


9. Open the following URL in your browser:
http://localhost:3000


For automatic server restarts during development:
npm run dev


Demo Admin Login
Field	Details
Admin ID	admin
Password	admin123
Role	Admin
The database initialization script creates the demo administrator account if it does not already exist.
How to Use
1. Open the Student Complaint Management System.
2. Students can create an account using their name, registration number, department and password.
3. Log in using the student registration number and password.
4. Open New Complaint.
5. Select the complaint category and priority.
6. Enter the complaint subject and details.
7. Click Submit Complaint.
8. The system generates a unique complaint ID.
9. Students can view their complaints and track their status.
10. Administrators can log in through the Admin panel.
11. Admins can view all complaints, update complaint status and provide responses.
12. Students can view the university's response through their complaint details.
13. Admins can search, filter, print and export complaint records.
Complaint Categories
- Academic
- Examination / Results
- Fee / Finance
- Hostel
- Transport
- Library
- Faculty / Staff Behaviour
- Facilities / Cleanliness
- Other
Complaint Status
- Pending
- In Review
- Resolved
- Rejected
API
The project includes the following REST API endpoints:
Method	Endpoint	Purpose
GET	/api/health	Check server status
GET	/api/auth/me	Get logged-in user
POST	/api/auth/register	Student registration
POST	/api/auth/login	User login
POST	/api/auth/logout	User logout
GET	/api/complaints	Get complaints
POST	/api/complaints	Submit complaint
PUT	/api/complaints/:id	Update complaint
DELETE	/api/complaints/:id	Delete complaint
Project Structure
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
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
├── README.txt
│
└── node_modules/


Notes
- MongoDB is used for storing user accounts and complaint records through the backend.
- Mongoose manages database models and connections.
- Passwords are hashed using bcryptjs.
- Express sessions maintain user login sessions.
- Students can only view their own complaints.
- Administrators can view and manage all complaints.
- Students can withdraw their own pending complaints.
- Administrators can update complaint status and provide university responses.
- CSV export and printing are available for complaint records.
- The application uses a MongoDB connection and requires a valid database connection to start.
