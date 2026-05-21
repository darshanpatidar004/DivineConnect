# DivineConnect – Temple & Pandit Booking Platform
**System Architecture & Technical Blueprint**

## 1. Production-Grade Scalable Design Overview

DivineConnect is built using a modern, decoupled microservices-inspired monolithic architecture initially, designed to easily scale into separate microservices as traffic grows. It uses 100% free and open-source infrastructure for zero-cost deployment while maintaining a "billion-dollar startup" premium aesthetic.

**Core Pillars:**
- **Frontend:** Next.js (App Router, SSR/SSG), Tailwind CSS, Framer Motion for cinematic UX.
- **Backend:** Node.js Express (or FastAPI) with modular clean architecture.
- *U *Database:** PostgreSQL (Relational Data) with Prisma ORM.
- **Realtime:** Native WebSockets / Socket.IO for Live Darshan & chat.
- **AI Integration:** Local LLM via Ollama for spiritual assistance.
- **Deployment:** Vercel (Frontend), Render/Railway (Backend), Supabase/Neon (DB).

---

## 2. Frontend Architecture & UI Component Structure

### Architecture (Next.js App Router)
- **SSR/SSG Strategy:** Temple profile pages and Pandit listings use SSG with ISR (Incremental Static Regeneration) for SEO and blazing-fast loads. User dashboards use CSR.
- **State Management:** Zustand for global state (auth, preferences), React Query for server state (caching, infinite scrolling).
- **Styling:** Tailwind CSS + shadcn/ui.
- **Animations:** Framer Motion (page transitions, glowing effects, animated diya flames).

### UI Component Structure
```text
frontend/
├── src/
│   ├── app/                 # Next.js App Router Pages
│   │   ├── (auth)/          # Login, Signup (JWT)
│   │   ├── temples/         # Temple Discovery & Details
│   │   ├── pandits/         # Pandit Listings & Booking
│   │   ├── dashboard/       # User/Pandit Dashboards
│   │   └── api/             # Next.js API Routes (BFF layer if needed)
│   ├── components/
│   │   ├── ui/              # shadcn base components (buttons, dialogs)
│   │   ├── shared/          # Navbar, Footer, Cinematic Hero, Particle Backgrounds
│   │   ├── forms/           # Booking forms, search filters
│   │   └── spiritual/       # Specific UI (Animated Diya, Mantra Scrollers)
│   ├── lib/                 # Utilities (Tailwind merge, formatting)
│   ├── hooks/               # Custom React hooks (useAuth, useWebsocket)
│   ├── store/               # Zustand stores
│   └── types/               # TypeScript interfaces
```

---

## 3. Backend Architecture & Folder Structure

### Architecture (Clean Architecture)
The backend follows the Repository Pattern and layered architecture, ensuring separation of concerns.

```text
backend/
├── src/
│   ├── controllers/         # Handles HTTP requests/responses
│   ├── services/            # Core business logic
│   ├── repositories/        # Database interaction (Prisma)
│   ├── routes/              # Express API route definitions
│   ├── middlewares/         # Auth (JWT), Rate Limiting, Error Handling
│   ├── websockets/          # Socket.IO event handlers
│   ├── config/              # Environment & DB configurations
│   ├── utils/               # Helpers (Hash, Token generation)
│   └── app.ts               # Express app setup
├── prisma/
│   └── schema.prisma        # Database Schema definition
├── Dockerfile
└── package.json
```

---

## 4. Database Schema (PostgreSQL via Prisma)

```prisma
// Users (User, Pandit, Temple Admin, Super Admin)
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  password  String
  name      String
  role      Role     @default(USER)
  profile   Profile?
  bookings  Booking[]
  reviews   Review[]
  createdAt DateTime @default(now())
}

enum Role { USER, PANDIT, TEMPLE_ADMIN, SUPER_ADMIN }

// Pandit Specific Info
model Profile {
  id             String  @id @default(uuid())
  userId         String  @unique
  user           User    @relation(fields: [userId], references: [id])
  expertise      String[]
  languages      String[]
  bio            String
  hourlyRate     Float
  isVerified     Boolean @default(false)
  availability   Schedule[]
}

// Temples
model Temple {
  id          String   @id @default(uuid())
  name        String
  category    String   // Shiva, Krishna, Devi, etc.
  description String
  location    String
  images      String[]
  adminId     String
  pujas       Puja[]
  events      Event[]
}

// Pujas & Bookings
model Puja {
  id          String   @id @default(uuid())
  title       String
  description String
  duration    Int      // minutes
  basePrice   Float
  templeId    String?
  temple      Temple?  @relation(fields: [templeId], references: [id])
}

model Booking {
  id          String   @id @default(uuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  panditId    String
  pujaId      String
  date        DateTime
  status      BookingStatus @default(PENDING)
  paymentId   String?
}

enum BookingStatus { PENDING, CONFIRMED, COMPLETED, CANCELLED }

// Realtime Events
model Event {
  id          String   @id @default(uuid())
  title       String
  date        DateTime
  templeId    String
  temple      Temple   @relation(fields: [templeId], references: [id])
  isLive      Boolean  @default(false)
  streamUrl   String?
}
```

---

## 5. API Design (REST + WebSocket)

**Auth:**
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login` (Returns JWT)

**Temples:**
- `GET /api/v1/temples` (Paginated, filtered)
- `GET /api/v1/temples/:id`

**Pandits:**
- `GET /api/v1/pandits`
- `GET /api/v1/pandits/:id/availability`

**Bookings:**
- `POST /api/v1/bookings`
- `GET /api/v1/bookings/me` (JWT required)
- `PATCH /api/v1/bookings/:id/status` (Pandit/Admin only)

**WebSockets:**
- `NAMESPACE /live-darshan` -> Emits `stream_started`, `viewer_count_update`
- `NAMESPACE /notifications` -> Emits `booking_confirmed`, `puja_reminder`

---

## 6. Workflows

### Authentication Flow
1. User submits email/password or Google OAuth.
2. Backend validates/creates user.
3. Backend generates Access Token (short-lived JWT) and Refresh Token (HTTP-only cookie).
4. Frontend stores Access Token in memory/Zustand and attaches to `Authorization: Bearer` header.

### Booking Workflow (Realtime Engine)
1. User selects Pandit/Puja and requests a slot.
2. **Slot Locking:** Backend temporarily locks the slot using Redis (or Postgres transactions) to prevent concurrent bookings.
3. User proceeds to Payment (Razorpay Free Tier / UPI Intent / Mock for Dev).
4. On success webhook, Booking is marked `CONFIRMED`.
5. WebSocket notification sent to Pandit's dashboard instantly.
6. Email/Push reminder scheduled via CRON or task queue.

### Admin Panel Workflow
1. Super Admin logs in and accesses `/admin`.
2. View analytics dashboard (Daily active users, total bookings).
3. Approve/Reject new Pandit profiles (Verification queue).
4. Manage Temple listings and moderate reviews.

---

## 7. AI & Realtime Architecture

### AI Spiritual Assistant
- **Integration:** Self-hosted Ollama (e.g., Llama-3 8B or Mistral) running on a free-tier compatible VM or local machine during development.
- **Workflow:** Frontend chat UI -> Backend `/api/v1/ai/chat` -> Local LLM generates response (context-aware of Vedas, Bhagavad Gita) -> Streams response back via Server-Sent Events (SSE).

### Realtime Architecture (Live Darshan)
- WebRTC (via Jitsi Meet open-source iframe) for one-on-one Pandit consultations.
- OBS Studio streaming to an open-source RTMP server (like Nginx-RTMP) embedded in the frontend using HLS/Dash for Live Darshan.

---

## 8. Deployment & CI/CD (Zero Cost Strategy)

### Docker Setup
**`docker-compose.yml`**:
```yaml
version: '3.8'
services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
      POSTGRES_DB: divineconnect
    ports:
      - "5432:5432"
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    depends_on:
      - db
  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
```

### CI/CD Setup (GitHub Actions)
- **CI Pipeline:** On PR to `main` -> Run ESLint, Prettier, TypeScript compilation, and unit tests.
- **CD Pipeline:**
  - Frontend: Automatic deployment to Vercel via GitHub integration.
  - Backend: Automatic deployment to Render/Railway via GitHub Webhooks.

### Free Tier Infrastructure Checklist:
- **Frontend Hosting:** Vercel (Free)
- **Backend Hosting:** Render Web Service (Free tier - spins down on inactivity)
- **Database:** Supabase (Free tier - 500MB DB, built-in Auth optionally)
- **Storage:** Supabase Storage (Free tier)
- **Payments:** Razorpay Test Mode / UPI Intent (Free integration)
- **Emails:** Resend (Free tier - 3000 emails/month)

---

## 9. Next Steps for Development
1. Scaffold Next.js frontend with Tailwind & shadcn.
2. Scaffold Node.js (Express) backend with Prisma.
3. Implement standard JWT Authentication.
4. Build out the Cinematic Landing Page.
5. Setup the Booking and Database logic.
