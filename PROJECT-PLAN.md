# Project Plan: Used Car Dealership

## Phase 1: Setup
- Express app with ESM, EJS layouts and partials
- Folder structure (models, views, controllers, routes, middleware)
- Global error handler
- PostgreSQL connection and environment variables

## Phase 2: Database
- Create tables: users, categories, vehicles, vehicle_images, reviews,
  service_requests, service_notes, contact_messages
- Foreign keys with CASCADE / SET NULL
- Seed data for categories, vehicles, and test accounts

## Phase 3: Public Pages
- Home page with featured vehicles
- Browse by category
- Vehicle detail page (/vehicle/:id)
- Contact form saved to the database

## Phase 4: Authentication
- Register and login with bcrypt
- express-session with a PostgreSQL session store
- Role middleware (owner, employee, user)

## Phase 5: User Features
- Create, edit, and delete reviews
- Submit service requests and view their status history

## Phase 6: Dashboards
- Employee: update request status, add notes, moderate reviews,
  view contact messages
- Owner: manage vehicles, categories, and users

## Phase 7: Security and Deployment
- Validation and sanitization on all forms
- Deploy to Render with a production database
- README with ERD, roles, test accounts, and known limitations


## Changes from the Original Plan

As I built the project, I made these changes to the plan above:

- **Phase 1:** Used header and footer partials instead of a layout package, to match the structure of my practice project. I also deployed to Render at the end of Phase 1 instead of waiting until Phase 7, so deployment problems would show up early.
- **Phase 2:** Added a `roles` table instead of storing the role as text on each user, and a `request_status_history` table so customers can see every status change, not just the current one. I also added an `is_featured` column to `vehicles` for the home page.
- **Phases 3–6:** Added validation and sanitization to each form as I built it, instead of saving it all for Phase 7.
- **Phase 6:** Added a system activity page for the owner. Employees can edit vehicle details, while only the owner can add or delete vehicles.
- **Phase 7:** Became a final security review instead of first-time validation. I also added vehicle image support, the ERD, and the README.