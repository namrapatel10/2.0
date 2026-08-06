# 🚀 Deployment Guide — Vercel & Netlify

This project is fully optimized and configured for one-click zero-downtime deployment on both **Vercel** and **Netlify**.

---

## 🔑 Environment Variables Required

Before deploying on either platform, configure the following **Environment Variables** in your platform settings:

| Variable Name | Example Value | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://zdeglliqupamklmzjngw.supabase.co` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGci...` | Supabase public API key |
| `NEXT_PUBLIC_ADMIN_USERNAME` | `admin` | Admin login username |
| `NEXT_PUBLIC_ADMIN_PASSWORD` | `Pragalbh` | Admin login password |

---

## ⚡ Option A: Deploying on Vercel (Recommended)

1. Push your project repository to **GitHub / GitLab / Bitbucket**.
2. Go to [Vercel Dashboard](https://vercel.com/new) and click **Add New > Project**.
3. Import your repository.
4. Expand **Environment Variables** and paste the 4 environment variables listed above.
5. Click **Deploy**. Vercel will automatically build and assign your live SSL domain.

---

## 🌐 Option B: Deploying on Netlify

1. Push your project repository to **GitHub / GitLab / Bitbucket**.
2. Go to [Netlify App](https://app.netlify.com/) and click **Add new site > Import an existing project**.
3. Select your repository provider and choose this repository.
4. Expand **Environment variables** and paste the 4 environment variables listed above.
5. Click **Deploy Pragalbh Wire ERP**. Netlify will use `netlify.toml` automatically.

---

## 🛠 Manual Local Build Verification

To verify that the production bundle builds without errors before pushing to Git:

```bash
npm run build
```
