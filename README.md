# MediSuite

MediSuite is a full-stack healthcare-management application for patients and care teams that need appointments, clinical records, laboratory results, billing, staffing, leave requests, notifications, and operational reporting in one place.

The application is built as a single Next.js service. Clerk provides authentication and session management, server actions implement mutations, Prisma provides typed access to MongoDB, and role-aware navigation and middleware separate patient, clinical, billing, and administrative workflows.

MediSuite is an application foundation, not a certified electronic health-record system. Organizations handling real patient information must complete their own privacy, security, regulatory, audit, retention, backup, and disaster-recovery reviews before production use.

## Problems MediSuite solves

Healthcare operations often become fragmented across appointment books, patient files, billing tools, laboratory notes, and staff schedules. MediSuite brings those workflows into one consistent interface.

- **Fragmented patient information:** Patient demographics, appointments, medical records, vital signs, diagnoses, laboratory results, and billing records remain connected.
- **Unclear appointment status:** Teams can schedule visits and track pending, scheduled, completed, or cancelled appointments.
- **Role confusion:** Clerk session metadata and route rules provide focused workspaces for administrators, doctors, nurses, laboratory technicians, cashiers, and patients.
- **Disconnected clinical workflows:** Clinicians can record vital signs, diagnoses, prescriptions, treatment plans, follow-up plans, and requested laboratory work around an appointment.
- **Manual billing visibility:** Services, patient bills, totals, discounts, payments, payment methods, and payment status are represented in one billing workflow.
- **Limited operational awareness:** Dashboards, search, notifications, ratings, audit logs, leave management, and paginated record views make important activity easier to find.
- **Inconsistent patient onboarding:** Patient registration captures identity, contact, emergency, insurance, consent, and medical-background information in a validated form.

## Platform features

### Authentication and authorization

- Sign up and sign in through Clerk-hosted authentication components.
- Protect application routes with Clerk middleware.
- Route users to role-specific dashboards.
- Read the active role from Clerk session metadata.
- Restrict administrative, clinical, laboratory, billing, and patient pages by role.
- Sign out securely through Clerk.

Supported application roles are `ADMIN`, `DOCTOR`, `NURSE`, `LAB_TECHNICIAN`, `CASHIER`, and `PATIENT`.

### Patient management

- Register and update patient profiles.
- Store contact, demographic, emergency-contact, insurance, consent, allergy, and medical-background information.
- View patient details and appointment history.
- Search and paginate patient records.
- Display patient-specific dashboard statistics and ratings.

### Appointments

- Book an appointment with a doctor, date, time, visit type, reason, and notes.
- Track pending, scheduled, completed, and cancelled states.
- View appointment details with the connected patient, doctor, medical record, and bill.
- Provide appointment lists appropriate to each role.

### Clinical records

- Record temperature, blood pressure, heart rate, respiratory rate, oxygen saturation, weight, and height.
- Add symptoms, diagnoses, notes, prescriptions, treatment plans, and follow-up plans.
- Request and record laboratory tests.
- Review medical histories and appointment-linked clinical records.
- Display blood-pressure and heart-rate charts.

### Billing and services

- Maintain a catalog of healthcare services and prices.
- Add billable services to an appointment.
- Calculate final bills with quantities, discounts, totals, and amount paid.
- Track cash or card payments and paid, unpaid, or part-paid status.
- Generate receipt numbers and review billing records.

### Staff operations

- Create doctors and staff records.
- Store departments, specializations, licensing information, employment type, and doctor working days.
- Submit and review staff leave requests.
- Collect patient ratings for doctors.
- Provide administrative audit-log and system-settings pages.
- Create and manage in-application notifications.

### Application experience

- Responsive landing, authentication, dashboard, record, search, settings, and detail pages.
- Role-aware sidebar navigation.
- Loading, empty, error, dialog, form-validation, and toast-feedback states.
- Paginated data tables and operational charts.
- Local variable fonts and optimized image handling.
- Dependency-free health endpoint for deployment monitoring.

## How the system works

### 1. Authentication

1. A user signs up or signs in through Clerk.
2. Clerk creates the authenticated session.
3. The application reads the user ID and role from the session claims.
4. `proxy.ts` redirects unauthenticated users to `/sign-in`.
5. The route-access map rejects roles that are not permitted to open a protected area.
6. The appropriate patient, doctor, staff, or administrator dashboard is displayed.

The role stored in Clerk public metadata must match one of the lowercase application role names, such as `doctor` or `lab_technician`.

### 2. Registering a patient

1. An authenticated patient opens the registration page.
2. React Hook Form and Zod validate the submitted fields.
3. A server action associates the patient profile with the Clerk user ID.
4. Prisma stores the record in MongoDB.
5. Patient pages retrieve the connected appointments, medical records, payments, and ratings.

### 3. Managing an appointment

1. A permitted user selects a patient, doctor, date, and time.
2. The server action validates the request and creates the appointment.
3. Staff update the appointment status as care progresses.
4. Vital signs, diagnoses, laboratory tests, and charges attach to the appointment.
5. Updated pages are revalidated so the latest state is displayed.

### 4. Recording care and billing

1. Clinical staff open an appointment record.
2. Vital signs and medical notes are saved in appointment-linked medical records.
3. Doctors add diagnoses, medications, treatment plans, and follow-up instructions.
4. Laboratory staff record requested test results.
5. Billable services are collected into a patient bill.
6. Payment totals and status are stored and made available to authorized users.

## Workflow summary

```text
Clerk sign-in
     |
     +-- PATIENT -------- registration, appointments, personal records
     |
     +-- DOCTOR --------- schedule, patients, diagnosis, medical records
     |
     +-- NURSE ---------- patients, appointments, vital signs
     |
     +-- LAB_TECHNICIAN - appointments, medical records, lab results
     |
     +-- CASHIER -------- appointments, services, billing
     |
     +-- ADMIN ---------- users, staff, doctors, settings, audit logs
                              |
                         Prisma Client
                              |
                         MongoDB Atlas
```

## Database model diagram

```text
Patient
 |- Appointment ---> Doctor
 |       |- MedicalRecords
 |       |    |- VitalSigns
 |       |    |- Diagnosis ---> Doctor
 |       |    `- LabTest ------> Services
 |       `- Payment
 |            `- PatientBills -> Services
 |- MedicalRecords[]
 |- Payment[]
 `- Rating[] --------> Doctor

Staff                 LeaveRequest
Notification          AuditLog
Doctor ----> WorkingDays[]
```

MongoDB document IDs are mapped through Prisma. Patient, doctor, and staff IDs can correspond to Clerk identities, while appointment and clinical record IDs use MongoDB ObjectIds.

## Project structure

```text
fullstack-healthcare/
|- app/
|  |- (auth)/                 Clerk sign-in and sign-up routes
|  |- (protected)/            role-protected application pages
|  |- actions/                server-side mutations
|  |- api/health/             Render health-check endpoint
|  |- fonts/                  local Geist font files
|  |- globals.css             global styles and design tokens
|  `- page.tsx                public landing page
|- components/
|  |- appointment/            clinical and billing appointment views
|  |- charts/                 dashboard and health charts
|  |- dialogs/                diagnosis, billing, vital-sign, and review dialogs
|  |- forms/                  doctor, staff, and appointment forms
|  |- settings/               service and quick-link settings
|  |- tables/                 shared record tables
|  `- ui/                     reusable Radix-based UI primitives
|- lib/                       database client, schemas, routes, and utilities
|- prisma/
|  |- schema.prisma           MongoDB data model
|  `- seed.ts                 development seed data
|- public/                    static assets
|- types/                     shared TypeScript definitions
|- utils/services/            server-side read/query services
|- proxy.ts                   Clerk authentication and role middleware
|- render.yaml                Render Blueprint
|- .env.example               sanitized environment template
`- README.md
```

## Tools and their purpose

| Tool | Purpose |
| --- | --- |
| Next.js 16 | App Router pages, server rendering, server actions, middleware, and production hosting. |
| React 19 | Interactive forms, dialogs, tables, charts, and application UI. |
| TypeScript | Static types across components, actions, services, and models. |
| Clerk | Authentication, sessions, hosted sign-in/sign-up UI, and role metadata. |
| Prisma | Typed MongoDB queries and relationships. |
| MongoDB Atlas | Persistent application data. |
| Tailwind CSS | Responsive styling and design tokens. |
| Radix UI | Accessible form and overlay primitives. |
| React Hook Form | Form state and validation integration. |
| Zod | Runtime validation for forms and server actions. |
| Recharts | Appointment, rating, vital-sign, and summary charts. |
| Sonner | Non-blocking success and error notifications. |
| Lucide React | Interface icons. |

## Requirements

- Node.js 20.9 or newer
- npm
- A MongoDB Atlas cluster or another Prisma-compatible MongoDB replica set
- A Clerk application with production or development keys

## Run locally

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the environment

Copy the sanitized template:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Set the following values:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_or_production_value
CLERK_SECRET_KEY=sk_test_or_production_value
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
DATABASE_URL=mongodb+srv://username:password@cluster-host/database?retryWrites=true&w=majority
```

Never commit `.env`. URL-encode special characters in the MongoDB username or password.

### 3. Generate the Prisma client

```bash
npm run db:generate
```

### 4. Start the application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Local routes

| Area | Address |
| --- | --- |
| Landing page | `http://localhost:3000` |
| Sign in | `http://localhost:3000/sign-in` |
| Sign up | `http://localhost:3000/sign-up` |
| Health check | `http://localhost:3000/api/health` |
| Administrator dashboard | `http://localhost:3000/admin` |
| Doctor dashboard | `http://localhost:3000/doctor` |
| Staff dashboard | `http://localhost:3000/staff` |
| Patient dashboard | `http://localhost:3000/patient` |

Protected routes require a valid Clerk session and the appropriate metadata role.

## Development commands

```bash
npm run dev          # start the development server
npm run build        # create an optimized production build
npm start            # run the production server
npm run lint         # run ESLint
npm run typecheck    # run TypeScript without emitting files
npm run db:generate  # generate Prisma Client
npm run db:push      # synchronize reviewed schema changes to MongoDB
npm run db:seed      # insert development seed data
```

Prisma Migrate does not support MongoDB. Do not add `prisma migrate deploy` to the Render build or deployment commands. Review schema changes and use `prisma db push` from a controlled environment when appropriate.

## Security notes

- Environment files at every directory depth are ignored; sanitized `.env.example` files remain versioned.
- `CLERK_SECRET_KEY` and `DATABASE_URL` are server-only secrets and must never receive a `NEXT_PUBLIC_` prefix.
- Clerk determines the authenticated user; client-provided identity and role values must not be trusted.
- Middleware restricts page access by role, but every sensitive server action must also enforce authorization because UI visibility is not a security boundary.
- MongoDB Atlas should allow only the Render service's outbound CIDR ranges, not `0.0.0.0/0`.
- Use separate Clerk and MongoDB credentials for development and production.
- Backups, retention policies, monitoring, incident response, and credential rotation must be configured before handling real patient data.
- This repository does not by itself establish HIPAA, GDPR, NDPR, or other healthcare/privacy compliance.

Rotate a credential immediately if it appears in source code, screenshots, chat messages, terminal output, logs, commits, or public history. Adding it to `.gitignore` does not remove it from earlier Git commits.

## Production deployment on Render

The repository includes [`render.yaml`](render.yaml), which creates one Next.js web service in Render's Frankfurt region.

1. Push the repository to your Git provider.
2. In Render, choose **New > Blueprint** and connect the repository.
3. Supply `DATABASE_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, and `CLERK_SECRET_KEY` when prompted.
4. Use Clerk production keys and add the final Render domain to the Clerk application's allowed production domains and redirect configuration.
5. Open the Render service's **Connect > Outbound** tab and copy every CIDR range.
6. In MongoDB Atlas, open **Security > Network Access** and add each Render CIDR range.
7. Deploy and confirm `https://YOUR-SERVICE.onrender.com/api/health` returns `{ "status": "ok" }`.
8. Sign in with each configured role and verify a database-backed page.

The Blueprint runs:

```text
Build: npm ci && npx prisma generate && npm run build
Start: npm start
Health: /api/health
```

Render supplies `PORT`; do not hardcode it. The Atlas connection cannot be verified by the dependency-free health endpoint, so complete a database-backed smoke test after every production configuration change.

## Deployment verification

1. Confirm the health endpoint returns HTTP 200.
2. Test Clerk sign-up, sign-in, and sign-out on the production domain.
3. Confirm unauthenticated protected routes redirect to sign-in.
4. Verify each role can open only its intended routes.
5. Register a patient and confirm the record persists after refresh.
6. Create and update an appointment.
7. Add vital signs, a diagnosis, and a laboratory result with suitable roles.
8. Generate a bill and update its payment status.
9. Submit and review a leave request.
10. Confirm secrets do not appear in browser bundles, responses, logs, or Git history.

## Important limitations

- Production authorization is dependent on correctly populated Clerk session metadata.
- The current health endpoint checks application availability, not Clerk or MongoDB connectivity.
- MongoDB schema synchronization is not automatic during deployment.
- Render free services can spin down after inactivity, making the first request slower.
- The repository currently has no automated test suite or continuous-integration workflow.
- Uploaded profile images reference remote URLs; production image storage and lifecycle policies must be managed separately.
- Healthcare compliance, encryption policy, access reviews, backups, audit retention, and disaster recovery require deployment-specific controls beyond this codebase.
