UNIVERSITY OF LAYYAH - STUDENT COMPLAINT MANAGEMENT SYSTEM

Existing frontend files (index.html, style.css, script.js, logo.jpg, university.jpg)
were kept unchanged. The existing frontend therefore continues to use browser localStorage.

ADDED BACKEND FILES
- package.json: Node.js dependencies and commands
- server.js: Express server; serves the existing website and exposes starter API endpoints
- .env.example: environment-variable template
- config/db.js: Mongoose connection
- models/User.js and models/Complaint.js: MongoDB models
- init.js: connects to MongoDB and creates the demo admin if it does not exist

SETUP
1. Install Node.js (LTS).
2. Open this project folder in VS Code.
3. In the terminal run: npm install
4. Copy .env.example and rename the copy to .env.
5. If using local MongoDB, keep the default MONGODB_URI in .env.
   If using MongoDB Atlas, replace MONGODB_URI with your Atlas connection string.
6. Initialize the database once: npm run init-db
7. Start the website/server: npm start
8. Open: http://localhost:3000

Demo admin for the ORIGINAL FRONTEND (localStorage): admin / admin123
The init script also creates an ADMIN record in MongoDB with this demo password.

IMPORTANT
To respect the instruction not to change existing project logic, script.js has not been
connected to the new database APIs. The backend and MongoDB models are added and ready,
but current registrations and complaints remain in the browser's localStorage until a
separate frontend integration is requested. Do not use the demo password in production.
