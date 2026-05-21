# Free Deployment Guide for DivineConnect

This guide explains how to deploy the DivineConnect application for free using Vercel (Frontend), Render (Backend), and Supabase (Database).

## Step 1: Database Setup (Supabase)
1.  Go to [supabase.com](https://supabase.com/) and create a free account.
2.  Create a new project named `DivineConnect`.
3.  Go to **Project Settings** > **Database**.
4.  Find your **Connection String** and select the **URI** tab.
5.  Copy the URL. It will look like: `postgresql://postgres:[YOUR-PASSWORD]@db.xxxx.supabase.co:5432/postgres`.
    *   **Note:** The application uses `sqlalchemy` with `asyncpg`. The backend is programmed to automatically convert your Supabase URL from `postgresql://` to `postgresql+asyncpg://`, so you can paste the original URI as-is.

## Step 2: Backend Deployment (Render)
1.  Go to [render.com](https://render.com/) and create a free account.
2.  Click **New +** > **Blueprint**.
3.  Connect your GitHub repository.
4.  Render will detect `render.yaml`. In the configuration, set these **Environment Variables**:
    *   `DATABASE_URL`: Paste your Supabase URI from Step 1.
    *   `JWT_SECRET`: `your-super-secret-key-change-in-production` (Original value used in app)
    *   `PHONEPE_MERCHANT_ID`: `PGTESTPAYUAT86`
    *   `PHONEPE_SALT_KEY`: `96434309-7796-489d-8924-ab56988a6076`
    *   `PHONEPE_SALT_INDEX`: `1`
    *   `PHONEPE_ENV`: `UAT`
5.  Click **Apply**. Copy your backend URL once live (e.g., `https://divineconnect-backend.onrender.com`).

## Step 3: Frontend Deployment (Vercel)
1.  Go to [vercel.com](https://vercel.com/) and import your repo.
2.  In **Environment Variables**, add:
    *   `NEXT_PUBLIC_API_URL`: [Your Render Backend URL from Step 2]
3.  Click **Deploy**.

## Summary of Environment Variables
| Variable Name | Original Value | Location |
| :--- | :--- | :--- |
| `DATABASE_URL` | *Your Supabase URI* | Render |
| `JWT_SECRET` | `your-super-secret-key-change-in-production` | Render |
| `PHONEPE_MERCHANT_ID` | `PGTESTPAYUAT86` | Render |
| `PHONEPE_SALT_KEY` | `96434309-7796-489d-8924-ab56988a6076` | Render |
| `PHONEPE_SALT_INDEX` | `1` | Render |
| `PHONEPE_ENV` | `UAT` | Render |
| `NEXT_PUBLIC_API_URL` | *Your Render Backend URL* | Vercel |
