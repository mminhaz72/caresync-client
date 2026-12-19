# CareSync — Telehealth & Specialist Care Booking Platform

A full-stack MERN/Next.js telehealth platform with role-based workflows (Patient, Operator/Doctor, Admin), atomic slot booking to prevent double-bookings, MongoDB aggregation analytics, and Gemini AI (`gemini-3.5-flash-lite`) health triage.

## Tech Stack
- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express.js, MongoDB Atlas (`getDB` native/driver queries & aggregation pipelines)
- **Auth & Security:** BetterAuth session management + JWT syncing
- **AI Triage:** Google Gen AI SDK (`@google/genai`) with `gemini-3.5-flash-lite` and `ai_logs` persistence

## Core Features
- **Role-Based Dashboards:**
  - **Patient:** Browse/filter specialists, book available consultation slots, view/cancel appointments.
  - **Operator / Doctor:** Create/manage consultation slots, track revenue/appointments/open slots, mark appointments as `Completed`.
  - **Admin:** Platform-wide analytics.
- **Double-Booking Prevention:** Atomic `findOneAndUpdate` slot reservation flow.
- **AI Health Assistant (`/ai-assistant`):** Bilingual (English & Bengali) symptom guidance, specialty recommendations, and home-care tips.
- **Light Theme Consistency:** Enforced light `color-scheme` and `#f8fafc` surface in `src/app/globals.css`.

## Project Structure
```text
caresync-server/
  ├── src/config/db.js
  ├── src/middleware/auth.js
  ├── src/routes/
  │   ├── ai.js
  │   ├── analytics.js
  │   ├── appointments.js
  │   ├── auth.js
  │   ├── doctors.js
  │   └── slots.js
  └── index.js

caresync-client/
  ├── src/app/
  │   ├── ai-assistant/page.tsx
  │   ├── dashboard/page.tsx
  │   ├── doctors/page.tsx
  │   ├── doctors/[id]/page.tsx
  │   └── globals.css
  └── ...