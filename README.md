# Binene Motors: Used Car Dealership

CSE 340 Final Project (Option B) by Jonathan Binene

- **Live site:** https://cse340-final-binene.onrender.com
- **Repository:** https://github.com/jbinene0/cse340-final-binene

## Project Description

Binene Motors is a used car dealership website where visitors can browse inventory by category and view details for each vehicle. Customers can create an account to leave reviews and submit service requests for their own vehicles, then follow each request as it moves from Submitted to In Progress to Completed. Employees handle those requests, moderate reviews, and read contact messages, while the owner manages the inventory, categories, and staff accounts.

## Tech Stack

- Node.js and Express 5 (ES modules)
- EJS server-side views with shared partials
- PostgreSQL (BYU-Idaho CSE IO), connected with `pg` over verified SSL
- express-session with a PostgreSQL session store
- bcrypt for password hashing, express-validator for validation
- Deployed on Render

## Database Design

![Database ERD](docs/erd.png)

The `session` table is created automatically by `connect-pg-simple` to store logins.

**Delete behavior**
- Deleting a vehicle removes its images and reviews (`CASCADE`)
- Deleting a user removes their reviews and service requests (`CASCADE`)
- Deleting a category keeps its vehicles as "Uncategorized" (`SET NULL`)
- Deleting a staff account keeps their notes and status history, with the author shown as a former staff member (`SET NULL`)
- Roles cannot be deleted while users have them (`RESTRICT`)

## User Roles

| Role | Can do |
|---|---|
| Visitor | Browse vehicles by category, view vehicle details, send a contact message, register |
| User | Everything a visitor can, plus: post, edit, and delete their own reviews (one per vehicle); submit service requests and view their status history and staff notes |
| Employee | Update service request status, add notes, moderate reviews, read contact messages, edit vehicle details |
| Owner | Everything an employee can, plus: add and delete vehicles, manage categories, promote or demote users and employees, delete accounts, view system activity |

## Service Request Workflow

Submitted → In Progress → Completed. Every status change is recorded in `request_status_history` with who made it and when, so customers can see the full history, not just the current status.

## Test Accounts

| Email | Role |
|---|---|
| owner@example.com | Owner |
| employee@example.com | Employee |
| user@example.com | User |

The password for all test accounts is the one provided in the course instructions.

## Security

As a cybersecurity major, I treated security as a core part of the build rather than something to add at the end. These are the main protections in the app:

- Parameterized queries everywhere (SQL injection prevention)
- All output escaped with `<%= %>` (XSS prevention)
- Passwords hashed with bcrypt; login uses a generic error and a dummy-hash comparison to avoid revealing which emails exist
- Session ID regenerated on login; full session destroyed on logout
- Session cookies: `httpOnly`, `secure` in production, `sameSite: 'lax'`
- Role checks on every protected route (`requireLogin`, `requireRole`)
- Ownership checks in SQL for reviews and service requests (IDOR prevention)
- Sessions ended immediately when a user's role changes or their account is deleted
- Server-side validation and sanitization on every form
- Error details hidden in production; secrets kept in environment variables

## Known Limitations

- The system activity page is built from existing tables, so it does not show deletions, role changes, or logins. A dedicated audit log table would fix this.
- No rate limiting on login or the contact form.
- No security headers middleware (such as helmet).
- Each vehicle has one primary image. Images come from the `public` folder or `https://` links; there is no file upload.
- After logging in, users always return to the home page, not the page they were trying to reach.
- Users cannot change their own password or profile.
- Success messages use URL query parameters instead of session flash messages, so they reappear if the page is refreshed.

## Running Locally

1. `npm install`
2. Create a `.env` file with: `NODE_ENV`, `PORT`, `DB_URL`, `SESSION_SECRET`, `ENABLE_SQL_LOGGING`
3. Run `src/models/sql/schema.sql`, then `src/models/sql/seed.sql`, against your database
4. `npm run dev`

## Credits

Vehicle photos from [Unsplash](https://unsplash.com) and [Pexels](https://www.pexels.com).