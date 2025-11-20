# Local Keyword Blog Builder - Quick Start Guide

This guide gets you running in 15 minutes.

## Prerequisites Checklist

- [ ] Node.js v18+ installed
- [ ] Firebase account created (free tier works)
- [ ] Google Gemini API key (get from https://aistudio.google.com/app/apikey)
- [ ] Firebase CLI installed (`npm install -g firebase-tools`)

## 5-Step Setup

### 1️⃣ Firebase Login & Project Setup

```powershell
# Login to Firebase
firebase login

# Initialize project (if not already done)
firebase init

# Select:
# - Hosting
# - Functions  
# - Firestore
# 
# When prompted:
# - Use existing project or create new
# - JavaScript for Functions
# - Yes to install dependencies
```

### 2️⃣ Update Project Configuration

Edit `.firebaserc` file and replace the project ID:

```json
{
  "projects": {
    "default": "YOUR-FIREBASE-PROJECT-ID"
  }
}
```

Find your project ID at: https://console.firebase.google.com

### 3️⃣ Install Dependencies

```powershell
cd functions
npm install
cd ..
```

### 4️⃣ Set Gemini API Key

```powershell
firebase functions:secrets:set GEMINI_API_KEY
```

When prompted, paste your Gemini API key.

Get your key: https://aistudio.google.com/app/apikey (free tier available!)

### 5️⃣ Deploy!

```powershell
firebase deploy
```

Wait 2-3 minutes for deployment to complete.

Your app will be live at: `https://YOUR-PROJECT-ID.web.app`

---

## Testing the App

1. Open your deployed URL
2. Click a template (e.g., "Plumber SEO Article")
3. Add some cities:
   ```
   Dallas, TX
   Austin, TX
   Houston, TX
   ```
4. Click "Generate localized posts"
5. Wait ~30 seconds
6. Download ZIP or export to WordPress!

---

## Common Issues

### ❌ "Gemini API key not configured"

**Fix:**
```powershell
firebase functions:secrets:set GEMINI_API_KEY
firebase deploy --only functions
```

### ❌ "Failed to load projects" in Admin

**Fix:**
```powershell
firebase deploy --only firestore
```

### ❌ Functions timeout

**Fix:** Edit `firebase.json` and add:
```json
{
  "functions": {
    "source": "functions",
    "runtime": "nodejs18",
    "timeout": "120s"
  }
}
```

---

## What's Included

✅ Main app with 10 industry templates  
✅ AI-powered localization (Google Gemini 1.5 Pro)  
✅ ZIP export (bulk download)  
✅ WordPress XML export  
✅ Admin dashboard (password: admin123)  
✅ Pricing page (Stripe test mode)  
✅ Project history saved to Firestore  

---

## Next Steps

1. **Test Thoroughly**: Generate posts for multiple industries
2. **Customize**: Edit templates in `public/app.js`
3. **Change Admin Password**: Edit `public/admin.html`
4. **Add Stripe Keys**: Edit `public/pricing.html` (optional)
5. **Create Demo Materials**: Screenshots + video walkthrough

---

## Production Checklist

Before selling/launching:

- [ ] Change admin password
- [ ] Update Firestore security rules
- [ ] Add real Stripe keys (if monetizing)
- [ ] Test with 20+ locations
- [ ] Create demo video
- [ ] Document any customizations
- [ ] Set up custom domain (optional)

---

## Estimated Costs

**Firebase (Free Tier):**
- Hosting: Free up to 10GB/month
- Functions: 2M invocations free/month
- Firestore: 50k reads, 20k writes free/day

**Gemini (Free Tier Available!):**
- Free: 60 requests/minute, 1,500/day
- Paid: Gemini 1.5 Pro: ~$0.001-0.005 per 1k tokens
- Per article: ~$0.01-0.05 (4x cheaper than GPT-4)
- 100 articles: ~$1-5

**Total:** ~$5-30/month depending on usage (or FREE on Gemini free tier!)

---

## Support

- **Firebase Issues**: https://firebase.google.com/support
- **Gemini Issues**: https://ai.google.dev/gemini-api/docs
- **This Codebase**: See full SETUP.md for detailed docs

---

## Quick Commands

```powershell
# Deploy everything
firebase deploy

# Deploy only functions
firebase deploy --only functions

# Deploy only hosting
firebase deploy --only hosting

# View function logs
firebase functions:log

# Test locally with emulators
firebase emulators:start
```

---

**You're ready! 🚀**

Your Local Keyword Blog Builder is live and ready to generate localized content at scale.
