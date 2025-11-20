# Local Keyword Blog Builder

A web application for agencies and marketers to generate localized SEO blog posts at scale. Input a base article, add target locations, and instantly generate dozens or hundreds of location-specific variations optimized for local search.

## 🎯 Product Overview

**What it does:** Takes a generic blog post template and automatically generates localized versions for multiple cities/locations, complete with city-specific content and local SEO optimization.

**Target Users:** SEO agencies, franchise businesses, local lead generation marketers, and digital marketing agencies.

**Value Proposition:** Create 50+ localized blog posts in minutes instead of hours. Perfect for agencies serving multi-location clients or businesses targeting multiple geographic markets.

---

## ✨ Features

### Core Features
- **AI-Powered Localization**: Uses OpenAI GPT-4 to intelligently adapt content for each location
- **Batch Generation**: Process 10-200+ locations in a single operation
- **Smart Placeholders**: Use `[CITY]` and `[SERVICE]` tokens that get intelligently replaced
- **Multiple Export Formats**: 
  - ZIP archive (one file per city)
  - WordPress XML import file
  - Clipboard copy (all posts)

### Premium Features
1. **Template Library**: 10 pre-built industry templates (Plumber, HVAC, Dentist, Auto Repair, etc.)
2. **Project History**: Automatic saving of all generated projects to Firestore
3. **WordPress Integration**: One-click export to WordPress-compatible XML
4. **Admin Dashboard**: Password-protected panel to view all projects and analytics
5. **Stripe-Ready Pricing Page**: Complete pricing structure with test-mode Stripe integration

### Customization Options
- **Tone Control**: Neutral, Professional, or Friendly
- **Length Settings**: Short (300-400 words), Medium (500-700), Long (800-1200)
- **Custom Base Articles**: Full control over template content and structure

---

## 🏗️ Tech Stack

- **Frontend**: Vanilla JavaScript + TailwindCSS (no framework bloat)
- **Backend**: Firebase Functions (Node.js)
- **Database**: Cloud Firestore
- **Hosting**: Firebase Hosting
- **AI Engine**: OpenAI GPT-4o API
- **Payments**: Stripe (test mode ready)
- **Export**: JSZip for client-side ZIP creation

**Why this stack?**
- Fast to deploy and maintain
- Minimal dependencies
- Easy to understand and customize
- Low hosting costs
- Attractive to buyers (no complex framework learning curve)

---

## 📁 Project Structure

```
Local-Keyword-Blog-Builder/
│
├── public/
│   ├── index.html          # Main application interface
│   ├── admin.html          # Admin dashboard (password protected)
│   ├── pricing.html        # Pricing page with Stripe integration
│   ├── main.css            # Custom styles
│   └── app.js              # Client-side application logic
│
├── functions/
│   ├── index.js            # Firebase Functions (API endpoints)
│   └── package.json        # Backend dependencies
│
├── firebase.json           # Firebase configuration
├── .firebaserc            # Firebase project settings
├── firestore.rules        # Database security rules
├── firestore.indexes.json # Database indexes
└── ReadMe.md             # This file
```

---

## 🚀 Setup Instructions

### Prerequisites

1. **Node.js** (v18 or higher)
2. **Firebase Account** (free tier works)
3. **Google Gemini API Key** (free tier available)
4. **Stripe Account** (optional, for payments)

### Step 1: Firebase Setup

```powershell
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase in this directory
firebase init

# Select these features:
# - Hosting
# - Functions
# - Firestore

# Choose "Use existing project" or create a new one
# Select JavaScript for Functions
# Install dependencies when prompted
```

### Step 2: Update Firebase Project ID

Edit `.firebaserc` and replace `your-firebase-project-id` with your actual Firebase project ID:

```json
{
  "projects": {
    "default": "your-actual-project-id"
  }
}
```

### Step 3: Install Dependencies

```powershell
# Install function dependencies
cd functions
npm install
cd ..
```

### Step 4: Set Gemini API Key

```powershell
# Set the Gemini API key as a secret
firebase functions:secrets:set GEMINI_API_KEY

# When prompted, paste your Gemini API key
```

To get a Gemini API key:
1. Go to https://makersuite.google.com/app/apikey or https://aistudio.google.com/app/apikey
2. Click "Create API Key"
3. Copy the key and save it securely

### Step 5: Deploy to Firebase

```powershell
# Deploy everything (hosting + functions)
firebase deploy

# Or deploy separately:
firebase deploy --only hosting
firebase deploy --only functions
firebase deploy --only firestore
```

### Step 6: Access Your App

After deployment, Firebase will provide a URL like:
```
https://your-project-id.web.app
```

---

## 🔧 Configuration

### Gemini API Settings

Edit `functions/index.js` to adjust AI behavior:

```javascript
// Change the model
model: "gemini-1.5-pro"  // or "gemini-1.5-flash" (faster, cheaper)

// Adjust creativity
temperature: 0.7  // 0.0 = deterministic, 1.0 = creative

// Token limits
maxOutputTokens: 8000  // Maximum length per response
```

### Admin Password

Default password: `admin123`

To change it, edit `public/admin.html`:

```javascript
const ADMIN_PASSWORD = "your-secure-password";
```

For production, set this via environment variable.

### Stripe Integration

Edit `public/pricing.html` to add your Stripe keys:

```javascript
// Replace with your publishable key
const stripe = Stripe('pk_live_your_real_key');

// Update price IDs from your Stripe dashboard
const STRIPE_PRICE_IDS = {
  starter: 'price_live_starter_real_id',
  agency: 'price_live_agency_real_id',
  enterprise: 'price_live_enterprise_real_id'
};
```

---

## 💡 Usage Guide

### Generating Localized Posts

1. **Choose a Template** (optional)
   - Select from 10 pre-built industry templates
   - Or write your own custom base article

2. **Write Base Article**
   - Use `[CITY]` placeholders where city names should appear
   - Use `[SERVICE]` or other placeholders as needed
   - Write in a natural, SEO-friendly style

3. **Add Target Locations**
   - Enter one city per line
   - Format: "City, State" or just "City"
   - Example:
     ```
     Dallas, TX
     Austin, TX
     Houston, TX
     ```

4. **Configure Settings**
   - Choose tone (Neutral, Professional, Friendly)
   - Select length (Short, Medium, Long)

5. **Generate**
   - Click "Generate localized posts"
   - Wait for AI processing (10-60 seconds depending on quantity)
   - View results in the right panel

6. **Export**
   - **Download ZIP**: Get individual .txt files for each city
   - **Export WP XML**: Get WordPress-compatible import file
   - **Copy All**: Copy all posts to clipboard as markdown

### Admin Dashboard

Access at: `https://your-app.web.app/admin.html`

Default password: `admin123`

Features:
- View total projects generated
- See total articles and cities covered
- Browse project history with details
- Useful for demos and analytics

---

## 🎨 Customization

### Adding New Templates

Edit `public/app.js` and add to the `templates` object:

```javascript
const templates = {
  yourIndustry: `# Your Industry Title in [CITY]

Your custom template content here with [CITY] placeholders...

## Services in [CITY]
- Service 1
- Service 2
`,
  // ... more templates
};
```

Then add the option to `index.html`:

```html
<option value="yourIndustry">Your Industry SEO Article</option>
```

### Styling

Edit `public/main.css` to customize:
- Colors (current: black/yellow theme)
- Fonts
- Spacing
- Border styles

### Tone Options

Add more tone options in `functions/index.js`:

```javascript
const toneInstructions = {
  neutral: "Use a balanced, informative tone.",
  professional: "Use a formal, authoritative tone.",
  friendly: "Use a warm, conversational tone.",
  urgent: "Use an action-oriented, compelling tone.",
  // Add more...
};
```

---

## 💰 Monetization Strategy

This app is designed to be flipped or sold as a SaaS product.

### Pricing Tiers (Suggested)

**Starter - $29/mo**
- 50 articles per month
- Basic templates
- ZIP export

**Agency - $99/mo** (Most Popular)
- Unlimited articles
- All templates
- WordPress export
- Project history
- Priority support

**Enterprise - $299/mo**
- Everything in Agency
- White-label option
- API access
- Custom integrations
- Dedicated support

### Estimated Flip Value

**Without users:**
- Basic MVP: $5,000 - $15,000
- With all 5 features: $25,000 - $45,000

**With traction:**
- 10 paying users: $45,000 - $90,000
- 50 users @ low MRR: $90,000 - $200,000

### Where to Sell

- **Flippa**: Popular marketplace for SaaS products
- **Acquire.com**: Higher-quality buyers, $50k+ deals
- **MicroAcquire**: Startups and micro-SaaS focus
- **Direct outreach**: Contact SEO agencies and marketing companies

---

## 🔒 Security Notes

### Before Going to Production

1. **Change Admin Password**
   - Move to environment variable
   - Use strong, random password

2. **Update Firestore Rules**
   - Current rules allow all read/write (dev only)
   - Add authentication requirements
   - Restrict by user ID

3. **Add Rate Limiting**
   - Prevent API abuse
   - Use Firebase Functions rate limiting

4. **Secure API Keys**
   - Never commit keys to Git
   - Use Firebase secrets for all keys
   - Rotate keys regularly

5. **Enable HTTPS Only**
   - Firebase Hosting does this by default
   - Ensure all API calls use HTTPS

---

## 🐛 Troubleshooting

### "Failed to generate posts"

**Possible causes:**
1. Gemini API key not set or invalid
2. Exceeded Gemini API quota (free tier: 60 requests/minute)
3. Network connectivity issues
4. Firebase Functions timeout (increase timeout in firebase.json)

**Solutions:**
- Check Firebase Functions logs: `firebase functions:log`
- Verify API key: `firebase functions:secrets:access GEMINI_API_KEY`
- Check Gemini usage at https://aistudio.google.com/app/apikey

### "Failed to load projects" in Admin

**Possible causes:**
1. Firestore not initialized
2. Database rules blocking access
3. No projects saved yet

**Solutions:**
- Deploy Firestore rules: `firebase deploy --only firestore`
- Check Firestore console for data
- Generate a test project first

### Functions Deployment Errors

**Common issues:**
- Node version mismatch (needs v18)
- Missing dependencies
- Firebase CLI not logged in

**Solutions:**
```powershell
# Update Firebase CLI
npm install -g firebase-tools@latest

# Re-login
firebase login --reauth

# Check Node version
node --version  # Should be 18.x or higher
```

---

## 📈 Analytics & Monitoring

### Firebase Console

Access at: https://console.firebase.google.com

Monitor:
- **Functions**: Execution times, error rates, invocation counts
- **Firestore**: Database usage, read/write counts
- **Hosting**: Page views, bandwidth usage

### Cost Monitoring

Typical costs (free tier):
- **Hosting**: Free up to 10GB/month
- **Functions**: 2M invocations free
- **Firestore**: 50k reads, 20k writes free per day

Gemini costs (generous free tier):
- **Free tier**: 60 requests per minute, 1,500 requests per day
- **Paid tier**: Gemini 1.5 Pro: $0.00125 per 1k input tokens, $0.005 per 1k output tokens
- Average article: ~$0.01-0.05 (4x cheaper than GPT-4)
- 100 articles: ~$1-5

---

## 🚢 Deployment Checklist

Before launching:

- [ ] Replace Firebase project ID in `.firebaserc`
- [ ] Set OpenAI API key with `firebase functions:secrets:set OPENAI_API_KEY`
- [ ] Change admin password in `admin.html`
- [ ] Update Stripe keys in `pricing.html` (if using payments)
- [ ] Test all features in production environment
- [ ] Update Firestore security rules for production
- [ ] Set up domain (optional): `firebase hosting:site:create`
- [ ] Enable analytics in Firebase console
- [ ] Create backup strategy for Firestore data

---

## 📄 License & Usage Rights

This codebase is designed to be sold/flipped. As the owner:

✅ You can:
- Sell the entire codebase
- White-label and rebrand
- Modify and extend features
- Use for commercial purposes
- Sell to multiple buyers with modifications

❌ You should not:
- Claim you wrote the underlying Firebase/OpenAI technologies
- Violate OpenAI's usage policies
- Redistribute the template itself as a template

---

## 🎯 Flip Package Checklist

When preparing to sell:

### Essential Documents
- [ ] This README (customized for your deployment)
- [ ] Screenshots of working app (3-5 images)
- [ ] Demo video (1-2 minutes showing full workflow)
- [ ] Revenue breakdown (if you have users)
- [ ] Traffic analytics (if applicable)

### Code Preparation
- [ ] Remove any personal information
- [ ] Clean up commented-out code
- [ ] Ensure all features work
- [ ] Document any custom modifications
- [ ] Provide Firebase project transfer instructions

### Marketing Materials
- [ ] Product description (100-200 words)
- [ ] Feature list with benefits
- [ ] Target market analysis
- [ ] Competitor comparison
- [ ] Growth potential explanation
- [ ] Suggested pricing tiers

---

## 🤝 Support & Questions

For issues with:
- **Firebase**: Check [Firebase Documentation](https://firebase.google.com/docs)
- **Gemini**: Visit [Google AI Studio](https://ai.google.dev/gemini-api/docs)
- **Stripe**: See [Stripe Documentation](https://stripe.com/docs)

---

## 🎉 What's Next?

Now that you have this built:

1. **Test thoroughly** - Generate posts for 20+ cities, verify quality
2. **Get feedback** - Show to 3-5 potential users, iterate
3. **Create demo content** - Screenshots, video walkthrough
4. **List for sale** - Flippa, MicroAcquire, or Acquire.com
5. **Consider adding users** - Even 5-10 paying customers 10x the value

**Estimated build-to-flip timeline:**
- Week 1: Deploy & test
- Week 2: Polish & create demo materials
- Week 3: List for sale
- Week 4-8: Negotiate & close deal

Target flip price with this complete feature set: **$30,000 - $80,000**

---

## 📞 Quick Start Commands

```powershell
# Initial setup
firebase login
firebase init
cd functions; npm install; cd ..

# Set API key
firebase functions:secrets:set GEMINI_API_KEY

# Deploy
firebase deploy

# View logs
firebase functions:log

# Test locally (requires emulators)
firebase emulators:start
```

---

**Built with 💛 by TCTC Systems**

Ready to flip? Good luck with your sale! 🚀
