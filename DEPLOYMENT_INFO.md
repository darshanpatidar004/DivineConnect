# DivineConnect Deployment Information

This document summarizes the deployment details for the DivineConnect application as of Thursday, May 21, 2026.

## 1. Application URLs
- **Frontend (Production):** [http://localhost:3000](http://localhost:3000)
- **Backend API:** [http://localhost:8000](http://localhost:8000)
- **Health Check:** [http://localhost:8000/api/v1/health](http://localhost:8000/api/v1/health)

## 2. Deployment Architecture
The application is deployed directly on the host machine using the following configuration:

### Backend (FastAPI)
- **Environment:** System Python 3.12
- **Command:** `python3 -m uvicorn src.main:app --host 0.0.0.0 --port 8000`
- **Port:** 8000
- **Database:** SQLite (`backend/dev.db`)
- **Mode:** Production (Reload disabled)

### Frontend (Next.js)
- **Environment:** Node.js
- **Build Command:** `npm run build` (Optimized production build)
- **Start Command:** `npm run start`
- **Port:** 3000
- **Base API URL:** `http://127.0.0.1:8000` (Configured in `.env.local`)

## 3. Key Fixes During Deployment
- **TypeScript Error:** Fixed a type mismatch in `frontend/src/app/pandits/[id]/page.tsx` where the `bookingStatus` state was missing the `'verifying'` literal type.
- **Dependency Resolution:** Backend dependencies were verified and installed using the system Python due to virtual environment creation restrictions.

## 4. Verification Steps
- [x] Backend Health Check (`/api/v1/health`) - **Passed**
- [x] Database Data Integrity (`/api/v1/temples`) - **Passed**
- [x] Frontend Production Build - **Passed**
- [x] Frontend SSR/CSR Loading - **Passed**

## 5. Maintenance Commands
To check if the services are running:
```bash
# Check Backend
pgrep -af uvicorn

# Check Frontend
pgrep -af next-server
```
