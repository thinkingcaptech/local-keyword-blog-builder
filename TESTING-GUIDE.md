# 🧪 Manual Testing Guide

## Quick 5-Minute Smoke Test

Before listing for sale or showing to buyers, run this quick test to ensure everything works perfectly.

---

## Test 1: Homepage Experience (2 minutes)

### Steps:
1. ✅ Open: https://local-keyword-blog-builder.web.app
2. ✅ Check visual appearance:
   - Dark background (maroon/black)
   - Gold accent colors (#D4AF37)
   - Professional fonts loaded
   - No layout breaking
   - Responsive on mobile

3. ✅ Test template selector:
   - Click dropdown
   - Should show 10 options:
     - Plumber
     - Roofer  
     - Car Wash
     - Dentist
     - Personal Trainer
     - Electrician
     - Locksmith
     - HVAC Technician
     - Real Estate Agent
     - Auto Repair Shop

4. ✅ Check default values:
   - Base article textarea: Should have sample content
   - Cities textarea: Should show "Dallas, Austin, Houston"

5. ✅ Test "Generate Posts" button:
   - Click button
   - Should show "Generating..." loading state
   - Button should be disabled during generation
   - Should take 10-30 seconds

### Expected Result:
- Homepage loads in <2 seconds
- All fonts render correctly
- Alchemical theme visible (gold + dark maroon)
- No console errors (open DevTools → Console)
- Loading indicator works

---

## Test 2: Content Generation (2 minutes)

### Steps:
1. ✅ Keep default template (Plumber)
2. ✅ Keep default cities (Dallas, Austin, Houston)
3. ✅ Click "Generate Posts"
4. ✅ Wait for results (10-30 seconds)
5. ✅ Verify results panel shows:
   - 3 posts generated
   - Each post has city name in title
   - Content is readable
   - No error messages

### Expected Result:
```
✓ Generated 3 localized posts!

Post 1: Emergency Plumbing Services in Dallas
[Content with "Dallas" mentioned naturally]

Post 2: Emergency Plumbing Services in Austin
[Content with "Austin" mentioned naturally]

Post 3: Emergency Plumbing Services in Houston
[Content with "Houston" mentioned naturally]
```

### If It Fails:
- Check Firebase Console → Functions logs
- Verify Gemini API key is set: `firebase functions:secrets:access GEMINI_API_KEY`
- Check browser console for JavaScript errors

---

## Test 3: ZIP Export (1 minute)

### Steps:
1. ✅ After generating posts, click "Download as ZIP"
2. ✅ File should download: `localized-posts-[timestamp].zip`
3. ✅ Open the ZIP file
4. ✅ Verify contains 3 HTML files:
   - `post_1.html` (Dallas)
   - `post_2.html` (Austin)
   - `post_3.html` (Houston)
5. ✅ Open one HTML file in browser
6. ✅ Check formatting:
   - Readable text
   - Proper HTML structure
   - City name appears in content

### Expected Result:
- ZIP downloads successfully (not blocked by popup blocker)
- Contains correct number of HTML files
- Files open in browser without errors
- Content is properly formatted

---

## Test 4: WordPress Export (30 seconds)

### Steps:
1. ✅ Click "Export to WordPress"
2. ✅ File should download: `wordpress-import-[timestamp].xml`
3. ✅ Open XML file in text editor
4. ✅ Verify structure:
   - Starts with `<?xml version="1.0"?>`
   - Contains `<rss version="2.0">`
   - Has 3 `<item>` blocks
   - Each item has `<title>`, `<content:encoded>`, `<wp:post_type>post</wp:post_type>`

### Expected Result:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
  xmlns:content="http://purl.org/rss/1.0/modules/content/"
  xmlns:wp="http://wordpress.org/export/1.2/">
<channel>
  <title>Localized Blog Posts</title>
  <item>
    <title>Emergency Plumbing Services in Dallas</title>
    <content:encoded><![CDATA[...]]></content:encoded>
    <wp:post_type>post</wp:post_type>
  </item>
  ...
</channel>
</rss>
```

**Bonus:** If you have a WordPress test site, import the XML to verify it works.

---

## Test 5: Copy to Clipboard (15 seconds)

### Steps:
1. ✅ Click "Copy to Clipboard"
2. ✅ Should see success message
3. ✅ Open Notepad/Word
4. ✅ Paste (Ctrl+V)
5. ✅ Verify all 3 posts appear with formatting

### Expected Result:
- Success message appears
- All content copied (not truncated)
- Formatting preserved (line breaks, paragraphs)

---

## Test 6: Admin Panel (1 minute)

### Steps:
1. ✅ Open: https://local-keyword-blog-builder.web.app/admin.html
2. ✅ Should see login prompt
3. ✅ Enter password: `admin123`
4. ✅ Click "Login"
5. ✅ Verify dashboard shows:
   - Total Projects: 1+ (from your test)
   - Total Articles: 3+ (from your test)
   - Last Generated: Recent timestamp
   - Project list with details

### Expected Result:
```
Admin Panel
-----------
Total Projects: 1
Total Articles Generated: 3
Last Generated: Just now

Recent Projects:
- Template: Plumber | Cities: 3 | 2024-01-15 10:30 AM
```

### If It Fails:
- Check browser console for errors
- Verify password is correct (admin123)
- Check if Firestore has data: Firebase Console → Firestore → `projects` collection

---

## Test 7: Pricing Page (30 seconds)

### Steps:
1. ✅ Open: https://local-keyword-blog-builder.web.app/pricing.html
2. ✅ Verify 3 pricing cards visible:
   - Starter: $29/month
   - Agency: $99/month
   - Enterprise: $299/month
3. ✅ Check features list for each tier
4. ✅ Click "Get Started" button
5. ✅ Should alert: "Stripe integration coming soon" or open Stripe checkout

### Expected Result:
- Pricing cards display correctly
- All text readable
- CTA buttons work (even if Stripe not configured)
- FAQ section loads

---

## Test 8: Mobile Responsiveness (1 minute)

### Steps:
1. ✅ Open homepage on phone OR use DevTools → Toggle device toolbar (Ctrl+Shift+M)
2. ✅ Select iPhone 12 Pro or similar
3. ✅ Check:
   - Text readable (not too small)
   - Buttons tappable (not overlapping)
   - No horizontal scrolling
   - Template dropdown works
   - Generate button accessible

### Expected Result:
- All content fits on screen
- Touch targets are large enough (48x48px minimum)
- No broken layout
- Can complete full flow on mobile

---

## Test 9: Error Handling (2 minutes)

### Test A: Empty Fields
1. ✅ Clear all textareas
2. ✅ Click "Generate Posts"
3. ✅ Should show error: "Please fill in all fields" or similar

### Test B: No Template Selected
1. ✅ Select "Choose a template..." (default)
2. ✅ Click "Generate Posts"
3. ✅ Should show error: "Please select a template"

### Test C: Network Error Simulation
1. ✅ Open DevTools → Network tab
2. ✅ Set throttling to "Offline"
3. ✅ Click "Generate Posts"
4. ✅ Should show error: "Network error" or "Failed to generate"

### Expected Result:
- All errors handled gracefully
- No blank screens
- User-friendly error messages
- Can retry after fixing issue

---

## Test 10: Browser Compatibility (5 minutes)

### Browsers to Test:
- ✅ Chrome (primary)
- ✅ Firefox
- ✅ Edge
- ✅ Safari (if on Mac)

### What to Check:
- All features work
- Fonts load correctly
- Colors render properly
- No console errors
- Downloads work

---

## 🎯 Final Checklist

After running all tests, verify:

- [ ] Homepage loads without errors
- [ ] Generate button creates posts
- [ ] ZIP export downloads successfully
- [ ] WordPress export downloads successfully
- [ ] Copy to clipboard works
- [ ] Admin panel accessible with password
- [ ] Pricing page displays correctly
- [ ] Mobile view works properly
- [ ] Error messages show when appropriate
- [ ] Works in Chrome, Firefox, Edge

**If all 10 items checked: READY TO LAUNCH! ✅**

---

## 🐛 Common Issues & Fixes

### Issue: "Gemini API key not configured"
**Fix:** 
```powershell
firebase functions:secrets:set GEMINI_API_KEY
firebase deploy --only functions
```

### Issue: "No response from API"
**Fix:**
- Check Gemini API quota: https://aistudio.google.com/app/apikey
- Verify Firebase project is on Blaze plan
- Check Functions logs: `firebase functions:log`

### Issue: ZIP download blocked
**Fix:**
- Allow popups in browser
- Check browser's download settings
- Try different browser

### Issue: Admin panel won't load projects
**Fix:**
- Check Firestore rules (should allow read)
- Verify data exists: Firebase Console → Firestore
- Check browser console for CORS errors

### Issue: Fonts not loading (fallback to system fonts)
**Fix:**
- Check Google Fonts CDN status
- Verify `<link>` tags in `<head>`
- Check for ad blocker blocking fonts

---

## 📸 Screenshot Checklist for Listing

Take these screenshots for marketplace listing:

1. ✅ **Homepage:** Full view with template selector
2. ✅ **Results Panel:** After successful generation (3+ posts visible)
3. ✅ **ZIP Download:** Browser download bar showing file
4. ✅ **Admin Dashboard:** Stats cards + project list
5. ✅ **Pricing Page:** All 3 tiers visible
6. ✅ **Mobile View:** Homepage on iPhone
7. ✅ **WordPress Export:** XML file open in editor (optional)

**Use lightshot, Snagit, or Windows Snipping Tool (Win+Shift+S)**

---

## 🎥 Demo Video Script (2-3 minutes)

**Intro (10 seconds):**
"Hi, this is Local Keyword Blog Builder - an AI-powered SaaS that generates localized content for SEO."

**Demo (90 seconds):**
1. Show homepage
2. Select "Plumber" template
3. Show default cities (Dallas, Austin, Houston)
4. Click "Generate Posts"
5. Show loading state
6. Show results (3 posts generated)
7. Click "Download as ZIP"
8. Open ZIP file
9. Show HTML files
10. Show admin panel
11. Show pricing page

**Closing (20 seconds):**
"Built with Firebase + Google Gemini AI. Fully documented, white-label ready, 99% profit margins. Perfect for flip or grow to $50k MRR."

**Record with:** Loom, OBS Studio, or ScreenFlow

---

## ✅ Testing Complete

Once you've completed all 10 tests and taken screenshots:

1. ✅ Document any issues found (and fix them)
2. ✅ Save screenshots to `/screenshots` folder
3. ✅ Upload demo video to YouTube (unlisted)
4. ✅ Update PRE-LAUNCH-AUDIT.md with results
5. ✅ Proceed to listing on marketplace

**You're ready to launch! 🚀**
