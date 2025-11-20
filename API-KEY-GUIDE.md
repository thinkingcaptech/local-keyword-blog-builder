# 🔑 API Key Configuration Guide

## For New Buyers: Replace API Keys in 5 Minutes

This guide shows you how to swap in your own Gemini API key and completely take ownership of the app.

---

## Step 1: Get Your Own Gemini API Key (FREE)

### Option A: Google AI Studio (Recommended - Free Tier Available)
1. Go to: https://aistudio.google.com/app/apikey
2. Click **"Get API Key"** or **"Create API Key"**
3. Select "Create API key in new project" or use existing project
4. Copy your key (starts with `AIzaSy...`)
5. **Free quota:** 15 requests/minute, 1,500 requests/day

### Option B: Google Cloud Console (For Production Scale)
1. Go to: https://console.cloud.google.com/
2. Enable **Generative Language API**
3. Go to **APIs & Services → Credentials**
4. Create **API Key**
5. Restrict key to Generative Language API
6. Copy your key

**Pricing:** Same as AI Studio ($0.01875/1M input tokens, $0.075/1M output tokens)

---

## Step 2: Replace the API Key in Firebase

### Using Firebase CLI (Recommended):

```powershell
# In your project directory
cd Local-Keyword-Blog-Builder

# Set your new API key
firebase functions:secrets:set GEMINI_API_KEY
# When prompted, paste YOUR key: AIzaSy...

# Verify it's set
firebase functions:secrets:access GEMINI_API_KEY

# Deploy
firebase deploy --only functions
```

### Using Firebase Console:

1. Go to: https://console.firebase.google.com/project/YOUR-PROJECT/functions
2. Click on **"Secrets"** tab (or Functions → Environment variables)
3. Find `GEMINI_API_KEY`
4. Click **"Edit"**
5. Paste your new key
6. Click **"Save"**
7. Redeploy functions: `firebase deploy --only functions`

---

## Step 3: Verify It Works

### Test the API Key:

```powershell
# Test generation
curl -X POST https://YOUR-PROJECT.web.app/api/generateLocalPosts \
  -H "Content-Type: application/json" \
  -d '{
    "baseArticle": "Test article for [CITY]",
    "cities": ["Dallas"],
    "template": "plumber"
  }'
```

### Check Logs:
```powershell
firebase functions:log --only generateLocalPosts
```

**Expected:** "Successfully generated posts" (not "API key not configured")

---

## Step 4: Remove Old API Key (Security)

### If This is a Fresh Purchase:

**Previous owner should:**
1. Delete their API key from Google AI Studio
2. Remove access to Firebase project
3. Revoke any service accounts

**You should:**
1. Generate new Firebase tokens
2. Verify no other secrets exist
3. Check Functions → Secrets for anything suspicious

---

## Alternative Models (Cost Reduction)

If you want to reduce costs even further or avoid vendor lock-in:

### Option 1: Gemini 1.5 Flash (50% Cheaper)
**Change 1 line in `functions/index.js`:**

```javascript
// OLD:
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

// NEW:
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
```

**Savings:** 50% cost reduction
**Quality:** Still excellent for content generation

---

### Option 2: OpenAI GPT-4o-mini
**Install OpenAI SDK:**
```powershell
cd functions
npm install openai
```

**Update `functions/index.js`:**
```javascript
const OpenAI = require('openai');
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// In generateLocalPosts function:
const completion = await openai.chat.completions.create({
  model: "gpt-4o-mini",
  messages: [{ role: "user", content: prompt }],
});
const content = completion.choices[0].message.content;
```

**Cost:** $0.15/1M input, $0.60/1M output (3x more than Gemini)

---

### Option 3: Claude 3.5 Haiku
**Install Anthropic SDK:**
```powershell
cd functions
npm install @anthropic-ai/sdk
```

**Update `functions/index.js`:**
```javascript
const Anthropic = require('@anthropic-ai/sdk');
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// In generateLocalPosts function:
const message = await anthropic.messages.create({
  model: "claude-3-5-haiku-20241022",
  max_tokens: 4096,
  messages: [{ role: "user", content: prompt }],
});
const content = message.content[0].text;
```

**Cost:** $0.80/1M input, $4.00/1M output (25x more than Gemini)

---

### Option 4: Self-Hosted Open Source (FREE)

**Use LLaMA 3.1 70B via Ollama:**

1. **Setup Ollama Server:**
```powershell
# On your server
curl https://ollama.ai/install.sh | sh
ollama pull llama3.1:70b
ollama serve
```

2. **Update Functions:**
```javascript
const response = await fetch('http://your-server:11434/api/generate', {
  method: 'POST',
  body: JSON.stringify({
    model: 'llama3.1:70b',
    prompt: prompt,
  }),
});
const data = await response.json();
const content = data.response;
```

**Cost:** $0 after server setup (~$50/month for GPU server)
**Best for:** High-volume (1,000+ generations/month)

---

## Cost Control & Safety

### Set Usage Limits in Google Cloud:

1. **Go to:** https://console.cloud.google.com/apis/api/generativelanguage.googleapis.com/quotas
2. **Set quotas:**
   - Requests per minute: 60 (default is unlimited)
   - Requests per day: 10,000
   - Tokens per minute: 1,000,000

### Enable Billing Alerts:

```
Google Cloud Console → Billing → Budgets & Alerts

Budget: $50/month
Alerts at: 50%, 90%, 100%
Email: your@email.com
```

### Add Cost Tracking to Functions:

**In `functions/index.js`:**
```javascript
function logCost(inputTokens, outputTokens) {
  const inputCost = (inputTokens / 1000000) * 0.01875;
  const outputCost = (outputTokens / 1000000) * 0.075;
  const totalCost = inputCost + outputCost;
  
  console.log(JSON.stringify({
    event: 'api_cost',
    input_tokens: inputTokens,
    output_tokens: outputTokens,
    cost_usd: totalCost.toFixed(6),
    timestamp: new Date().toISOString()
  }));
}

// After generation:
const usage = result.response.usageMetadata;
logCost(usage.promptTokenCount, usage.candidatesTokenCount);
```

**View costs:**
```powershell
firebase functions:log | grep api_cost
```

---

## Token Limit Safety Mechanism

### Add to `functions/index.js`:

```javascript
// Before calling AI
function validateInput(baseArticle, cities) {
  const maxArticleLength = 10000; // ~7,500 tokens
  const maxCities = 50;
  
  if (baseArticle.length > maxArticleLength) {
    throw new Error(`Article too long. Max ${maxArticleLength} characters.`);
  }
  
  if (cities.length > maxCities) {
    throw new Error(`Too many cities. Max ${maxCities} cities per generation.`);
  }
  
  // Estimate cost
  const estimatedInputTokens = baseArticle.length * 0.75; // rough estimate
  const estimatedOutputTokens = cities.length * 4000;
  const estimatedCost = (estimatedInputTokens / 1000000) * 0.01875 + 
                       (estimatedOutputTokens / 1000000) * 0.075;
  
  if (estimatedCost > 0.50) {
    console.warn(`⚠️ High cost generation: $${estimatedCost.toFixed(4)}`);
  }
  
  return { estimatedCost };
}

// In generateLocalPosts:
const validation = validateInput(baseArticle, cities);
console.log(`Estimated cost: $${validation.estimatedCost.toFixed(6)}`);
```

### Add UI Warning in `public/index.html`:

```html
<script>
// Before generating
const cities = document.getElementById('cities').value.split('\n').filter(c => c.trim());
const baseArticle = document.getElementById('baseArticle').value;

if (cities.length > 20) {
  const confirmed = confirm(
    `You're generating ${cities.length} posts. ` +
    `Estimated cost: $${(cities.length * 0.003).toFixed(3)}. Continue?`
  );
  if (!confirmed) return;
}
</script>
```

---

## API Key Best Practices

### ✅ DO:
- Restrict API key to Generative Language API only
- Set up billing alerts
- Rotate keys every 90 days
- Use separate keys for dev/staging/prod
- Monitor usage weekly

### ❌ DON'T:
- Commit API keys to Git (use Firebase Secrets)
- Share keys via email
- Use same key across multiple projects
- Leave keys unrestricted

---

## Troubleshooting

### "API key not configured"
```powershell
firebase functions:secrets:set GEMINI_API_KEY
firebase deploy --only functions
```

### "Invalid API key"
- Verify key starts with `AIzaSy...`
- Check key isn't expired
- Ensure Generative Language API is enabled

### "Quota exceeded"
- Check: https://console.cloud.google.com/apis/api/generativelanguage.googleapis.com/quotas
- Increase quotas or wait for reset
- Consider upgrading to paid tier

### "Billing not enabled"
- Go to: https://console.cloud.google.com/billing
- Enable billing (required for Cloud Functions)
- Even with free tier usage, billing must be "enabled"

---

## For Buyers: Handoff Checklist

When purchasing this app, ensure:

- [ ] Previous owner removes their API key
- [ ] You generate your own Gemini API key
- [ ] API key set in Firebase Secrets
- [ ] Functions redeployed with new key
- [ ] Test generation works
- [ ] Billing alerts configured
- [ ] Usage quotas set
- [ ] Previous owner revokes Firebase access
- [ ] You have admin access to Firebase project

**Transfer time:** 15-30 minutes

---

## Model Comparison Chart

| Model | Input Cost | Output Cost | Speed | Quality | Best For |
|-------|-----------|-------------|-------|---------|----------|
| **Gemini 2.0 Flash** | $0.01875/1M | $0.075/1M | Fast | Excellent | ✅ Recommended |
| Gemini 1.5 Flash | $0.01/1M | $0.04/1M | Fast | Great | Budget option |
| GPT-4o-mini | $0.15/1M | $0.60/1M | Medium | Excellent | OpenAI preference |
| Claude 3.5 Haiku | $0.80/1M | $4.00/1M | Fast | Great | Anthropic preference |
| LLaMA 3.1 70B | $0* | $0* | Slow | Good | High-volume/privacy |

*Self-hosting costs: ~$50-200/month for GPU server

---

## Highlighting State-of-the-Art Model

### In Your Sales Copy:

> **"Future-Proof AI Technology"**
> 
> Uses Google's Gemini 2.0 Flash Experimental - the latest state-of-the-art model with:
> - ⚡ 1M token context window (handles any content length)
> - 🚀 10-30 second generation speed
> - 💰 Most cost-effective model on the market ($0.01875/1M tokens)
> - 🎯 Optimized for long-form content generation
> - 🔮 Regular updates from Google ensure quality improvements
> 
> **Unlike competitors using older GPT-3.5 or GPT-4, you get bleeding-edge AI at 1/50th the cost.**

---

## Support Resources

- **Gemini API Docs:** https://ai.google.dev/gemini-api/docs
- **Firebase Secrets:** https://firebase.google.com/docs/functions/config-env#secret-manager
- **Billing Console:** https://console.cloud.google.com/billing
- **Usage Dashboard:** https://console.cloud.google.com/apis/dashboard

---

**Questions?** Check SETUP.md or SECURITY.md for additional configuration guidance.
