import functions from "firebase-functions";
import admin from "firebase-admin";
import { GoogleGenerativeAI } from "@google/generative-ai";

admin.initializeApp();

const SYSTEM_PROMPT = `You are a localization content engine for SEO agencies.
You take a generic article and a list of locations, and you produce a customized version for each location.
You preserve the structure and SEO intent of the original while adapting examples, references, and details to match the city and region.

You output content in a structured, machine-parsable format.
Each location should be output with this exact format:

[CITY_NAME]::
<article content here>

Make sure to:
- Replace [CITY] placeholders with actual city names
- Adjust local references (neighborhoods, landmarks, climate)
- Maintain SEO optimization and keyword density
- Keep the same general structure and headings
- Sound natural, not robotic`;

export const generateLocalPosts = functions
  .runWith({ secrets: ["GEMINI_API_KEY"] })
  .https.onRequest(async (req, res) => {
  // Handle CORS
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Headers", "Content-Type");
  res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  
  if (req.method === "OPTIONS") {
    res.status(204).send("");
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { baseArticle, cities, tone, length } = req.body || {};

  if (!baseArticle || !Array.isArray(cities) || cities.length === 0) {
    res.status(400).json({ error: "Missing baseArticle or cities." });
    return;
  }

  // ===== COST SAFETY MECHANISMS =====
  const MAX_CITIES = 100; // Configurable limit
  const MAX_ARTICLE_LENGTH = 15000; // ~11,250 tokens
  const COST_WARNING_THRESHOLD = 0.10; // Warn if cost > $0.10

  if (cities.length > MAX_CITIES) {
    res.status(400).json({ 
      error: `Too many cities. Maximum ${MAX_CITIES} cities per generation.`,
      limit: MAX_CITIES,
      requested: cities.length
    });
    return;
  }

  if (baseArticle.length > MAX_ARTICLE_LENGTH) {
    res.status(400).json({ 
      error: `Base article too long. Maximum ${MAX_ARTICLE_LENGTH} characters.`,
      limit: MAX_ARTICLE_LENGTH,
      current: baseArticle.length
    });
    return;
  }

  // Estimate cost for logging
  const estimatedInputTokens = (baseArticle.length + 500) * 0.75; // rough token estimate
  const estimatedOutputTokens = cities.length * 4000; // ~4k tokens per city
  const estimatedInputCost = (estimatedInputTokens / 1000000) * 0.01875;
  const estimatedOutputCost = (estimatedOutputTokens / 1000000) * 0.075;
  const estimatedTotalCost = estimatedInputCost + estimatedOutputCost;

  console.log(JSON.stringify({
    event: 'generation_started',
    cities_count: cities.length,
    article_length: baseArticle.length,
    estimated_input_tokens: Math.round(estimatedInputTokens),
    estimated_output_tokens: Math.round(estimatedOutputTokens),
    estimated_cost_usd: estimatedTotalCost.toFixed(6),
    timestamp: new Date().toISOString()
  }));

  if (estimatedTotalCost > COST_WARNING_THRESHOLD) {
    console.warn(`⚠️ HIGH COST GENERATION: $${estimatedTotalCost.toFixed(4)} for ${cities.length} cities`);
  }
  // ===== END COST SAFETY =====

  try {
    const prompt = buildPrompt(baseArticle, cities, tone, length);
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      res.status(500).json({ error: "Gemini API key not configured. Set GEMINI_API_KEY environment variable." });
      return;
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

    const fullPrompt = `${SYSTEM_PROMPT}\n\n${prompt}`;
    
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: fullPrompt }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 8000,
      },
    });

    if (!result.response) {
      console.error("Gemini API error: No response");
      res.status(500).json({ error: "Gemini API request failed. Check your API key and quota." });
      return;
    }

    const text = result.response.text();
    const posts = parsePostsFromModel(text, cities);

    // Log actual usage and cost
    const usage = result.response.usageMetadata || {};
    const actualInputTokens = usage.promptTokenCount || 0;
    const actualOutputTokens = usage.candidatesTokenCount || 0;
    const actualInputCost = (actualInputTokens / 1000000) * 0.01875;
    const actualOutputCost = (actualOutputTokens / 1000000) * 0.075;
    const actualTotalCost = actualInputCost + actualOutputCost;

    console.log(JSON.stringify({
      event: 'generation_completed',
      cities_count: cities.length,
      posts_generated: posts.length,
      actual_input_tokens: actualInputTokens,
      actual_output_tokens: actualOutputTokens,
      actual_cost_usd: actualTotalCost.toFixed(6),
      cost_per_city: (actualTotalCost / cities.length).toFixed(6),
      timestamp: new Date().toISOString()
    }));

    res.json({ 
      posts,
      usage: {
        inputTokens: actualInputTokens,
        outputTokens: actualOutputTokens,
        totalTokens: actualInputTokens + actualOutputTokens,
        estimatedCost: actualTotalCost.toFixed(6)
      }
    });
  } catch (err) {
    console.error("Error generating posts:", err);
    res.status(500).json({ error: "Failed to generate posts: " + err.message });
  }
});

export const saveProject = functions.https.onRequest(async (req, res) => {
  // Handle CORS
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Headers", "Content-Type");
  res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  
  if (req.method === "OPTIONS") {
    res.status(204).send("");
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    const project = req.body;
    const db = admin.firestore();

    const docRef = await db.collection("projects").add({
      ...project,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    res.json({ status: "ok", id: docRef.id });
  } catch (err) {
    console.error("Error saving project:", err);
    res.status(500).json({ error: "Failed to save project: " + err.message });
  }
});

export const getProjects = functions.https.onRequest(async (req, res) => {
  // Handle CORS
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Headers", "Content-Type");
  res.set("Access-Control-Allow-Methods", "GET, OPTIONS");
  
  if (req.method === "OPTIONS") {
    res.status(204).send("");
    return;
  }

  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    const db = admin.firestore();
    const snapshot = await db.collection("projects")
      .orderBy("createdAt", "desc")
      .limit(100)
      .get();

    const projects = [];
    snapshot.forEach(doc => {
      projects.push({
        id: doc.id,
        ...doc.data()
      });
    });

    res.json({ projects });
  } catch (err) {
    console.error("Error fetching projects:", err);
    res.status(500).json({ error: "Failed to fetch projects: " + err.message });
  }
});

function buildPrompt(baseArticle, cities, tone, length) {
  const toneInstructions = {
    neutral: "Use a balanced, informative tone.",
    professional: "Use a formal, authoritative tone suitable for business contexts.",
    friendly: "Use a warm, conversational tone that's approachable and engaging."
  };

  const lengthInstructions = {
    short: "Keep each article concise, around 300-400 words.",
    medium: "Write each article with moderate detail, around 500-700 words.",
    long: "Create comprehensive articles with full detail, around 800-1200 words."
  };

  return `Base article template:
"""
${baseArticle}
"""

Locations to localize for:
${cities.join("\n")}

Tone: ${toneInstructions[tone] || toneInstructions.neutral}
Desired length: ${lengthInstructions[length] || lengthInstructions.medium}

Instructions:
- For each location, replace placeholders like [CITY] with the actual city name.
- Where relevant, adjust references (neighborhoods, landmarks, climate, local culture).
- Maintain the same general outline and heading structure.
- Focus on local SEO language without sounding robotic.
- Keep keyword density appropriate for SEO.

Output format (IMPORTANT - follow this exactly):
For each city output in this exact structure:

[CITY_NAME]::
<full article text here>

Do this for every city in the list. Separate each city's content clearly with the city name followed by double colons.`;
}

function parsePostsFromModel(text, cities) {
  const lines = text.split("\n");
  const posts = [];
  let currentCity = null;
  let buffer = [];

  const flush = () => {
    if (currentCity && buffer.length) {
      posts.push({
        city: currentCity,
        content: buffer.join("\n").trim()
      });
    }
    currentCity = null;
    buffer = [];
  };

  for (const line of lines) {
    // Detect header line like "Dallas, TX::" or "Dallas::"
    const match = line.match(/^(.+?)::\s*$/);
    if (match) {
      flush();
      currentCity = match[1].trim();
    } else {
      if (currentCity) {
        buffer.push(line);
      }
    }
  }
  flush();

  // Fallback: if model output doesn't parse well, return one post per city with simple replacement
  if (posts.length === 0) {
    return cities.map(city => ({
      city,
      content: text.replaceAll("[CITY]", city).trim()
    }));
  }

  return posts;
}
