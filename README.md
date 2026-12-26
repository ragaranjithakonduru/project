# CEW Network — MERN starter

## Requirements
- Node.js 20+ and npm
- MongoDB Community Server running locally, or a MongoDB Atlas connection
- Visual Studio Code

## Run backend
1. Open this folder in VS Code.
2. Open terminal: `cd server`
3. Run `npm install`
4. Copy `.env.example` to `.env` and set unique `JWT_SECRET` and `ADMIN_REPORT_PASSWORD` values.
5. Ensure MongoDB is running and `MONGO_URI` is correct.
6. Run `npm run dev` (API: http://localhost:5000).

## Run frontend (second terminal)
1. `cd client`
2. `npm install`
3. `npm run dev`
4. Open the URL printed by Vite (normally http://localhost:5173).

## Create the first administrator
For safety, public registration never grants admin privileges. Register a normal user first, then promote that account directly in MongoDB Compass/mongosh:
`use cew_network`
`db.users.updateOne({email:"admin@yourcompany.com"},{$set:{role:"admin",verified:true}})`
Log out and log back in. Replace the email with the account you registered.

## Included
- Employee registration and login (bcrypt password hashing, JWT authentication)
- Admin employee verification and account listing
- Company-scoped employee posts across the requested categories
- Optional image upload (JPG/PNG/WEBP, 5 MB limit)
- Admin summary report and CSV employee report with second-password check

## Important production work still required
This is a learning/prototype starter, not a production-ready corporate system. Add email-domain/HR verification, rate limiting, audit logs, CSRF strategy if using cookies, secure deployment/HTTPS, file malware scanning and cloud object storage, pagination, validation, backups, and tests. Define the exact meaning and fields of the requested "Bank report" with the organization before implementing it. The current CSV is protected by admin login plus a separate report password; it is not an encrypted/password-locked file. Do not store bank account numbers or financial data without a documented business need, strict access policy, and security review.
