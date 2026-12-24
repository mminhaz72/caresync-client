# CareSync Client (Frontend)

Frontend web application for **CareSync**, a full-stack telehealth consultation and appointment booking platform. Built with **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS**, integrated with the live **CareSync Server** and **SSLCommerz Sandbox** checkout flow.

## Live Links

- **Frontend App (Vercel):** https://caresync-client-gilt.vercel.app
- **Backend API (Render):** https://caresync-server-e06x.onrender.com

## Key Features

- **Specialist Discovery & Detailed Profiles (`/doctors`, `/doctors/[id]`):**
  - Browse specialists by department, specialty, and consultation fee.
  - View clinical biography, qualifications, experience, BMDC registration number, languages, clinic, ratings, and availability.
  - Save/bookmark favorite specialists locally (`localStorage`).
  - Interactive slot picker displaying live `Available` and `Booked` states for both `Online` and `In-Person` consultations.
- **Direct SSLCommerz Sandbox Checkout:**
  - Patients enter contact phone, primary symptoms, and optional medical history right on the doctor's profile page.
  - Clicking **Confirm & Pay via SSLCommerz** calls `POST /api/payments/init` and redirects directly to SSLCommerz's `GatewayPageURL` supporting **Cards**, **Mobile Banking**, and **Net Banking**.
  - Verified payments redirect to **`/payment/success`**, showing Transaction ID, Amount Paid, Specialist, confirmed Schedule, a **Download PDF Receipt** button, and a link to the dashboard.
- **Patient Dashboard (`/dashboard`):**
  - **My Appointments:** Track consultations, see `Paid` / `Confirmed` / `Cancelled` badges, join online sessions, or cancel bookings.
  - **Payment History:** View SSLCommerz transactions, amounts, payment status, and download PDF invoices.
  - **Saved Specialists & Profile Settings:** Quick access to bookmarked doctors and account details.
- **Specialist / Doctor Dashboard (`/dashboard`):**
  - **Analytics & Earnings:** KPI cards for Total Revenue, Total Appointments, Completed Consultations, and Open Time Slots, plus Consultation Progress and Monthly Appointment Revenue charts.
  - **Schedule & Time Slots:** Create and manage consultation slots with overlap protection and live `AVAILABLE` / `BOOKED` status.
  - **My Patients Queue & Credentials & Docs:** Manage booked patient visits and profile credentials.
- **Navigation & AI Assistant:** Includes Home, Find Specialists, Clinics & Departments, How It Works, and AI Health Assistant navigation links.

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript & React
- **Styling:** Tailwind CSS
- **UI & Feedback:** `lucide-react` icons, `sonner` toast notifications
- **Deployment:** Vercel

## Key Routes

| Route | Description |
| :--- | :--- |
| `/` | Landing page |
| `/doctors` | Find Specialists directory (also handles `?payment=failed` / `?payment=cancelled` return redirects) |
| `/doctors/[id]` | Specialist profile, slot selection, booking form, and SSLCommerz payment initiation |
| `/login` | User authentication with `redirect` query support |
| `/dashboard` | Role-based workspace for Patients and Specialists |
| `/payment/success` | Post-validation booking confirmation page with PDF receipt download |

## End-to-End Booking & Payment Flow

1. A logged-in **Patient** opens `/doctors/[id]`, picks an available time slot, enters phone number, symptoms, and optional medical history.
2. Submitting the form sends `POST /api/payments/init` to the CareSync backend via `src/lib/api`.
3. The backend atomically locks the slot, saves a `pending` / `unpaid` appointment, initializes SSLCommerz v4, and returns `GatewayPageURL`.
4. The client redirects the browser directly to the **SSLCommerz Sandbox** checkout UI (`CARDS`, `MOBILE BANKING`, `NET BANKING`).
5. After payment confirmation on the Sandbox screen, the backend validates the transaction server-side, marks the appointment `paid` and `confirmed`, and redirects to `/payment/success` with `tranId`, `amount`, `doctor`, `appointmentId`, and `schedule`.
6. Failed or cancelled transactions automatically unlock the slot and return the user to `/doctors`.

## Local Setup

1. Open your `caresync-client` repository folder and install dependencies:
   ```bash
   cd caresync-client
   npm install
   ```
2. Ensure your API client configuration (`src/lib/api`) points to your backend base URL (either `http://localhost:5000` for local development or `https://caresync-server-e06x.onrender.com`).
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` in your browser.

## Deployment (Vercel)

Deployed on Vercel at `https://caresync-client-gilt.vercel.app`. Make sure the backend's `CLIENT_URL` environment variable matches the deployed frontend origin without a trailing slash so CORS and payment redirects work smoothly.