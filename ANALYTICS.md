# Analytics & Monitoring Guide

## 📊 Analytics Setup for Local Keyword Blog Builder

This guide helps you track user behavior, API usage, and business metrics.

---

## 1. Google Analytics 4 Setup

### Implementation
Add to `public/index.html`, `public/admin.html`, and `public/pricing.html`:

```html
<!-- Before closing </head> tag -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX'); // Replace with your GA4 ID
</script>
```

### Key Events to Track

**In `public/app.js`:**
```javascript
// Track when user clicks Generate
document.getElementById("generateBtn").addEventListener("click", () => {
  gtag('event', 'generate_click', {
    'event_category': 'engagement',
    'event_label': 'Generate Posts Button'
  });
  handleGenerate();
});

// Track successful generation
function handleGenerate() {
  // ... existing code ...
  
  gtag('event', 'posts_generated', {
    'event_category': 'conversion',
    'event_label': 'AI Generation Success',
    'value': cities.length // Number of posts
  });
}

// Track downloads
function handleDownloadZip() {
  gtag('event', 'download_zip', {
    'event_category': 'conversion',
    'event_label': 'ZIP Download',
    'value': cities.length
  });
  
  // ... existing code ...
}

// Track WordPress export
function handleExportWordPress() {
  gtag('event', 'export_wordpress', {
    'event_category': 'conversion',
    'event_label': 'WordPress XML Export'
  });
  
  // ... existing code ...
}

// Track template selections
document.getElementById("templateSelect").addEventListener("change", (e) => {
  gtag('event', 'template_selected', {
    'event_category': 'engagement',
    'event_label': e.target.value
  });
});

// Track pricing page visits
// In pricing.html
gtag('event', 'page_view', {
  'page_title': 'Pricing',
  'page_location': window.location.href
});

// Track plan selections
function selectPlan(planName) {
  gtag('event', 'select_plan', {
    'event_category': 'conversion',
    'event_label': planName,
    'value': planName === 'Enterprise' ? 299 : planName === 'Agency' ? 99 : 29
  });
  
  // ... existing Stripe code ...
}
```

---

## 2. Firebase Analytics

### Enable in Firebase Console
1. Go to Firebase Console → Analytics
2. Click "Enable Google Analytics"
3. Link to existing GA4 or create new

### Track Custom Events

**In `functions/index.js`:**
```javascript
const { getAnalytics } = require('firebase-admin/analytics');

// Track API calls
exports.generateLocalPosts = functions
  .runWith({ secrets: ["GEMINI_API_KEY"] })
  .https.onRequest(async (req, res) => {
    const startTime = Date.now();
    
    try {
      // ... existing generation code ...
      
      const duration = Date.now() - startTime;
      
      // Log for BigQuery export
      console.log(JSON.stringify({
        event: 'api_generate_posts',
        duration_ms: duration,
        cities_count: cities.length,
        template: template,
        success: true,
        timestamp: new Date().toISOString()
      }));
      
    } catch (err) {
      console.log(JSON.stringify({
        event: 'api_generate_posts',
        error: err.message,
        success: false,
        timestamp: new Date().toISOString()
      }));
    }
  });
```

---

## 3. Custom Dashboard

### Create Analytics Dashboard Page

**New file: `public/analytics.html`:**
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Analytics Dashboard</title>
  <link rel="stylesheet" href="main.css">
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
</head>
<body>
  <div class="container">
    <h1>Analytics Dashboard</h1>
    
    <div class="stats-grid">
      <div class="stat-card">
        <h3>Total Generations</h3>
        <p id="totalGenerations">0</p>
      </div>
      <div class="stat-card">
        <h3>Total Posts Created</h3>
        <p id="totalPosts">0</p>
      </div>
      <div class="stat-card">
        <h3>Total Downloads</h3>
        <p id="totalDownloads">0</p>
      </div>
      <div class="stat-card">
        <h3>Conversion Rate</h3>
        <p id="conversionRate">0%</p>
      </div>
    </div>
    
    <canvas id="usageChart"></canvas>
  </div>
  
  <script src="analytics.js"></script>
</body>
</html>
```

**New file: `public/analytics.js`:**
```javascript
// Fetch analytics from Firestore
async function loadAnalytics() {
  try {
    const response = await fetch('/api/getProjects');
    const projects = await response.json();
    
    // Calculate metrics
    const totalGenerations = projects.length;
    const totalPosts = projects.reduce((sum, p) => sum + p.cities.length, 0);
    
    // Get download count from localStorage (client-side tracking)
    const downloads = parseInt(localStorage.getItem('downloadCount') || '0');
    
    const conversionRate = totalGenerations > 0 
      ? ((downloads / totalGenerations) * 100).toFixed(1) 
      : 0;
    
    // Update DOM
    document.getElementById('totalGenerations').textContent = totalGenerations;
    document.getElementById('totalPosts').textContent = totalPosts;
    document.getElementById('totalDownloads').textContent = downloads;
    document.getElementById('conversionRate').textContent = conversionRate + '%';
    
    // Create chart
    createUsageChart(projects);
    
  } catch (err) {
    console.error('Error loading analytics:', err);
  }
}

function createUsageChart(projects) {
  // Group by date
  const dateGroups = {};
  projects.forEach(p => {
    const date = new Date(p.timestamp).toLocaleDateString();
    dateGroups[date] = (dateGroups[date] || 0) + 1;
  });
  
  const dates = Object.keys(dateGroups).sort();
  const counts = dates.map(d => dateGroups[d]);
  
  const ctx = document.getElementById('usageChart').getContext('2d');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: dates,
      datasets: [{
        label: 'Generations per Day',
        data: counts,
        borderColor: '#D4AF37',
        backgroundColor: 'rgba(212, 175, 55, 0.1)',
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: 'Usage Over Time'
        }
      }
    }
  });
}

// Track downloads in localStorage
function trackDownload() {
  const count = parseInt(localStorage.getItem('downloadCount') || '0');
  localStorage.setItem('downloadCount', count + 1);
}

// Call this in app.js when user downloads
// Add to handleDownloadZip() and handleExportWordPress()

loadAnalytics();
```

---

## 4. API Usage Monitoring

### Track Gemini API Costs

**In `functions/index.js`:**
```javascript
function logAPIUsage(promptTokens, responseTokens, model) {
  const costPerInputToken = 0.00001875; // Gemini 2.0 Flash pricing
  const costPerOutputToken = 0.000075;
  
  const inputCost = promptTokens * costPerInputToken;
  const outputCost = responseTokens * costPerOutputToken;
  const totalCost = inputCost + outputCost;
  
  console.log(JSON.stringify({
    event: 'api_usage',
    model: model,
    prompt_tokens: promptTokens,
    response_tokens: responseTokens,
    input_cost_usd: inputCost.toFixed(6),
    output_cost_usd: outputCost.toFixed(6),
    total_cost_usd: totalCost.toFixed(6),
    timestamp: new Date().toISOString()
  }));
  
  return totalCost;
}

// Use after generation:
const result = await model.generateContent(prompt);
const usage = result.response.usageMetadata;
logAPIUsage(usage.promptTokenCount, usage.candidatesTokenCount, 'gemini-2.0-flash-exp');
```

### Export to BigQuery

1. Go to Firebase Console → Analytics → BigQuery linking
2. Enable daily export
3. Query logs with SQL:

```sql
SELECT
  DATE(timestamp) as date,
  COUNT(*) as total_generations,
  SUM(CAST(JSON_EXTRACT_SCALAR(jsonPayload, '$.cities_count') AS INT64)) as total_posts,
  AVG(CAST(JSON_EXTRACT_SCALAR(jsonPayload, '$.duration_ms') AS FLOAT64)) as avg_duration_ms
FROM
  `your-project.firebase_logs.cloudfunction_googleapis_com_cloud_functions`
WHERE
  JSON_EXTRACT_SCALAR(jsonPayload, '$.event') = 'api_generate_posts'
  AND timestamp >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 30 DAY)
GROUP BY
  date
ORDER BY
  date DESC
```

---

## 5. Error Tracking with Sentry

### Setup
```powershell
npm install @sentry/node --save
```

**In `functions/index.js`:**
```javascript
const Sentry = require("@sentry/node");

Sentry.init({
  dsn: "https://YOUR_SENTRY_DSN@sentry.io/PROJECT_ID",
  tracesSampleRate: 1.0,
});

exports.generateLocalPosts = functions
  .runWith({ secrets: ["GEMINI_API_KEY"] })
  .https.onRequest(async (req, res) => {
    try {
      // ... existing code ...
    } catch (err) {
      Sentry.captureException(err);
      console.error("Error:", err);
      res.status(500).json({ error: err.message });
    }
  });
```

---

## 6. User Behavior Tracking

### Track Time on Page
```javascript
// In app.js
let pageLoadTime = Date.now();

window.addEventListener('beforeunload', () => {
  const timeSpent = Math.round((Date.now() - pageLoadTime) / 1000);
  gtag('event', 'time_on_page', {
    'event_category': 'engagement',
    'value': timeSpent
  });
});
```

### Track Input Activity
```javascript
// Track when user starts typing
document.getElementById("baseArticle").addEventListener('input', function() {
  if (!this.dataset.tracked) {
    gtag('event', 'input_started', {
      'event_category': 'engagement',
      'event_label': 'Base Article'
    });
    this.dataset.tracked = 'true';
  }
});
```

---

## 7. Business Metrics Dashboard

### Key Metrics to Track

**Activation Metrics:**
- Signups (if you add auth)
- First generation within 24 hours
- First download within 7 days

**Engagement Metrics:**
- Generations per user
- Average posts per generation
- Time between generations

**Conversion Metrics:**
- Download rate (downloads / generations)
- Pricing page views
- Plan selections

**Revenue Metrics:**
- MRR (Monthly Recurring Revenue)
- ARPU (Average Revenue Per User)
- CAC (Customer Acquisition Cost)
- LTV (Lifetime Value)

### Sample Calculation Code
```javascript
// Calculate MRR
const subscriptions = [
  { plan: 'Starter', count: 20 },
  { plan: 'Agency', count: 5 },
  { plan: 'Enterprise', count: 2 }
];

const prices = {
  'Starter': 29,
  'Agency': 99,
  'Enterprise': 299
};

const mrr = subscriptions.reduce((sum, sub) => {
  return sum + (sub.count * prices[sub.plan]);
}, 0);

console.log(`MRR: $${mrr}`); // $2,276
console.log(`ARR: $${mrr * 12}`); // $27,312
```

---

## 8. Performance Monitoring

### Firebase Performance

**Add to `public/index.html`:**
```html
<script src="https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.7.1/firebase-performance.js"></script>
<script>
  const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    projectId: "local-keyword-blog-builder",
    // ... other config
  };
  
  firebase.initializeApp(firebaseConfig);
  const perf = firebase.performance();
  
  // Track custom trace
  const trace = perf.trace('generate_posts');
  trace.start();
  
  // ... after generation completes
  trace.stop();
</script>
```

### Monitor Function Performance
```javascript
// In functions/index.js
const startTime = Date.now();

// ... generation logic ...

const duration = Date.now() - startTime;
console.log(`Generation took ${duration}ms`);

if (duration > 30000) {
  console.warn(`⚠️ Slow generation: ${duration}ms`);
}
```

---

## 9. A/B Testing Setup

### Test Different CTAs

**In `public/index.html`:**
```javascript
// Randomly assign variant
const variant = Math.random() < 0.5 ? 'A' : 'B';
localStorage.setItem('variant', variant);

const buttonText = variant === 'A' 
  ? 'Generate My Posts' 
  : 'Create Content Now';

document.getElementById('generateBtn').textContent = buttonText;

// Track which variant performed better
gtag('event', 'variant_assigned', {
  'event_category': 'experiment',
  'event_label': variant
});
```

---

## 10. Weekly Report Automation

### Create Summary Email Script

**New file: `functions/weeklyReport.js`:**
```javascript
const functions = require('firebase-functions');
const admin = require('firebase-admin');
const nodemailer = require('nodemailer');

exports.sendWeeklyReport = functions.pubsub
  .schedule('every monday 09:00')
  .timeZone('America/New_York')
  .onRun(async (context) => {
    const db = admin.firestore();
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    
    const snapshot = await db.collection('projects')
      .where('timestamp', '>=', oneWeekAgo.toISOString())
      .get();
    
    const totalProjects = snapshot.size;
    const totalPosts = snapshot.docs.reduce((sum, doc) => {
      return sum + doc.data().cities.length;
    }, 0);
    
    const emailBody = `
      Weekly Report - Local Keyword Blog Builder
      
      📊 This Week's Stats:
      - Total Generations: ${totalProjects}
      - Total Posts Created: ${totalPosts}
      - Average Posts/Generation: ${(totalPosts / totalProjects).toFixed(1)}
      
      🚀 Keep up the great work!
    `;
    
    // Send email (configure nodemailer with your SMTP)
    console.log(emailBody);
  });
```

---

## 11. Analytics Checklist for Buyers

**Day 1:**
- [ ] Set up Google Analytics 4
- [ ] Add GA tracking code to all pages
- [ ] Test event tracking

**Week 1:**
- [ ] Enable Firebase Analytics
- [ ] Link to BigQuery
- [ ] Set up performance monitoring

**Month 1:**
- [ ] Create custom dashboard
- [ ] Set up weekly reports
- [ ] Implement A/B testing
- [ ] Configure Sentry error tracking

---

## 12. Key Performance Indicators (KPIs)

### North Star Metric
**Posts Generated Per Week** - Indicates user engagement and value delivery

### Supporting Metrics
- **Activation Rate**: % of visitors who generate at least 1 post
- **Retention Rate**: % of users who return within 7 days
- **Download Rate**: % of generations that result in download
- **Expansion Revenue**: Users upgrading from Starter → Agency → Enterprise

---

## Summary

This analytics setup gives you complete visibility into:
- ✅ User behavior (what they click, how long they stay)
- ✅ API costs (track Gemini spend)
- ✅ Business metrics (MRR, conversion rates)
- ✅ Performance (response times, errors)
- ✅ Growth trends (daily active users, viral coefficient)

**Estimated Setup Time: 3-6 hours**

Start with Google Analytics (1 hour), then add custom event tracking (2 hours), then build dashboard (3 hours).
