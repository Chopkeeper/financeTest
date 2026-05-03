# Employee Payroll Portal

A professional-grade payroll system built with React, Express, and SQLite.

## Features
- **Admin Panel**: Manage employees, upload payroll via Excel, view analytics.
- **Employee Portal**: View payslip history, download as PDF.
- **Security**: Role-based access (RBAC), bcrypt hashing, JWT authentication.

## Local Development
1. Clone the project.
2. Install dependencies: `npm install`
3. Set environment variables in `.env` (see `.env.example`).
4. Run in dev mode: `npm run dev`
5. build for production: `npm run build`
6. Start production server: `npm start`

## Excel Template
You can download a sample payroll template directly from the Admin Dashboard under the "Bulk Upload" section.

## Tech Stack
- Frontend: React 18, Tailwind CSS, Lucide Icons, Chart.js, Framer Motion
- Backend: Express.js, TypeScript
- Database: SQLite (via better-sqlite3)
- Libraries: xlsx (SheetJS), PDFKit, bcryptjs, jsonwebtoken
