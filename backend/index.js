// index.js — AI-Powered Course Recommendation Backend

import express from "express";
import axios from "axios";
import * as cheerio from "cheerio";
import puppeteer from "puppeteer";
import dotenv from "dotenv";
import cors from "cors";
dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

// -----------------------------
// Utility: Normalize + Ranker
// -----------------------------
function normalize(item) {
  return {
    id: item.url || `${item.source}:${item.title?.slice(0, 60)}`,
    platform: item.source || "unknown",
    title: item.title || "Untitled",
    link: item.url || null,
    price: item.price || null,
    rating: item.rating || null,
    fetchedAt: new Date().toISOString(),
  };
}

function ranker(items, opts = {}) {
  const { prefer = [] } = opts;
  return items
    .map((item) => {
      let score = 0;
      if (item.rating) score += (item.rating / 5) * 50;
      if (item.platform === "freecodecamp" || item.platform === "youtube") score += 20;
      if (item.platform === "udemy") score += 10;
      if (item.price?.toLowerCase?.().includes("free")) score += 10;
      if (prefer.includes("video") && item.platform === "youtube") score += 15;
      return { ...item, score };
    })
    .sort((a, b) => b.score - a.score);
}

// -----------------------------
// Crawlers
// -----------------------------
export async function udemyCrawler(query, opts = { max: 6 }) {
  const results = [];
  const browser = await puppeteer.launch({
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-blink-features=AutomationControlled",
      "--disable-dev-shm-usage",
      "--disable-accelerated-2d-canvas",
      "--no-first-run",
      "--no-zygote",
      "--disable-gpu"
    ],
  });

  try {
    const page = await browser.newPage();
    
    // Bot detection evasion
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    );
    
    await page.setJavaScriptEnabled(true);
    await page.setViewport({ width: 1920, height: 1080 });

    // Additional bot detection evasion
    await page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, 'webdriver', { get: () => false });
      Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3] });
    });

    const url = `https://www.udemy.com/courses/search/?q=${encodeURIComponent(query)}&src=sac&kw=${encodeURIComponent(query.split(' ')[0])}`;
    
    console.log(`🔍 Searching Udemy for: ${query}`);
    
    await page.goto(url, { 
      waitUntil: "networkidle2",
      timeout: 30000 
    });

    // Wait for course elements with multiple fallback selectors
    try {
      await page.waitForSelector('[data-purpose="course-card"], .course-card, a.ud-heading-md, [class*="course-card"]', { 
        timeout: 15000 
      });
    } catch (e) {
      console.warn("Course cards not found with primary selectors, trying alternatives...");
      
      // Take screenshot for debugging
      await page.screenshot({ path: 'udemy-debug.png' });
      
      // Check if we got blocked
      const bodyText = await page.evaluate(() => document.body.innerText);
      if (bodyText.includes("bot") || bodyText.includes("Blocked") || bodyText.includes("Access Denied")) {
        throw new Error("Udemy blocked the request");
      }
    }

    // Wait for content to load
    await new Promise((r) => setTimeout(r, 3000));

    const courses = await page.evaluate((max) => {
      const out = [];
      
      // Multiple possible selectors for course cards
      const selectors = [
        '[data-purpose="course-card"]',
        '.course-card',
        '.course-card-module--container',
        'div[class*="course-card"]',
        'a.ud-heading-md'
      ];
      
      let courseCards = [];
      for (const selector of selectors) {
        courseCards = Array.from(document.querySelectorAll(selector));
        if (courseCards.length > 0) break;
      }
      
      console.log(`Found ${courseCards.length} course cards`);
      
      for (let i = 0; i < Math.min(courseCards.length, max); i++) {
        try {
          const card = courseCards[i];
          const linkEl = card.querySelector('a') || card;
          
          // Extract title
          const titleEl = card.querySelector('h3, .ud-heading-md, [data-purpose="course-title-url"]') || linkEl;
          const title = titleEl?.innerText?.trim() || "Untitled";
          
          // Extract URL
          let url = linkEl.href;
          if (url && !url.startsWith('http')) {
            url = "https://www.udemy.com" + url;
          }
          
          // Extract price
          let price = "N/A";
          const priceSelectors = [
            '[data-purpose="course-price-text"]',
            '.price-text--price-part',
            '.ud-sr-only',
            '[class*="price"]'
          ];
          
          for (const selector of priceSelectors) {
            const priceEl = card.querySelector(selector);
            if (priceEl?.innerText?.trim()) {
              price = priceEl.innerText.trim();
              break;
            }
          }
          
          // Extract rating
          let rating = null;
          const ratingSelectors = [
            '[data-purpose="rating-number"]',
            '.rating-number',
            '[aria-label*="rating"]'
          ];
          
          for (const selector of ratingSelectors) {
            const ratingEl = card.querySelector(selector);
            if (ratingEl?.innerText) {
              const ratingText = ratingEl.innerText.trim();
              rating = parseFloat(ratingText);
              if (!isNaN(rating)) break;
            }
          }
          
          out.push({
            source: "Udemy",
            title: title,
            url: url || null,
            price: price,
            rating: rating,
          });
        } catch (error) {
          console.warn(`Error processing course ${i}:`, error);
        }
      }
      return out;
    }, opts.max);

    results.push(...courses);
    
    console.log(`✅ Found ${courses.length} Udemy courses`);
    
  } catch (e) {
    console.error("❌ Udemy crawl failed:", e.message);
  } finally {
    await browser.close();
  }

  return results;
}

async function courseraCrawler(query, opts = { max: 6 }) {
  const url = `https://www.coursera.org/search?query=${encodeURIComponent(query)}`;
  try {
    const { data } = await axios.get(url, { headers: { "User-Agent": process.env.USER_AGENT } });
    const $ = cheerio.load(data);
    const results = [];
    $('a[href^="/learn/"]').slice(0, opts.max).each((_, el) => {
      const title = $(el).find("h2").text().trim() || $(el).text().trim();
      const link = "https://www.coursera.org" + $(el).attr("href");
      if (title)
        results.push({
          source: "Coursera",
          title,
          url: link,
          price: "Free/Pay",
          rating: null,
        });
    });
    return results;
  } catch (e) {
    console.warn("Coursera crawl failed:", e.message);
    return [];
  }
}

async function freecodecampCrawler(query, opts = { max: 6 }) {
  const url = "https://www.freecodecamp.org/learn/";
  try {
    const { data } = await axios.get(url);
    const $ = cheerio.load(data);
    const results = [];
    $("main a").each((i, el) => {
      if (results.length >= opts.max) return;
      const text = $(el).text().trim();
      const href = $(el).attr("href");
      if (text.toLowerCase().includes(query.toLowerCase())) {
        results.push({
          source: "freeCodeCamp",
          title: text,
          url: "https://freecodecamp.org" + href,
          price: "Free",
          rating: null,
        });
      }
    });
    return results;
  } catch (e) {
    console.warn("freeCodeCamp crawl failed:", e.message);
    return [];
  }
}

async function youtubeService(query, opts = { max: 6 }) {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return [];
  try {
    const params = new URLSearchParams({
      part: "snippet",
      q: query + " full course tutorial",
      type: "video",
      maxResults: String(opts.max),
      key,
    });
    const { data } = await axios.get(`https://www.googleapis.com/youtube/v3/search?${params}`);
    return data.items.map((i) => ({
      source: "YouTube",
      title: i.snippet.title,
      url: `https://youtube.com/watch?v=${i.id.videoId}`,
      price: "Free",
      rating: null,
    }));
  } catch (e) {
    console.warn("YouTube fetch failed:", e.message);
    return [];
  }
}

// -----------------------------
// API Route (Main Endpoint)
// -----------------------------
app.post("/api/recommendations", async (req, res) => {
  const prefs = req.body;

  if (!prefs.domain || !prefs.goal || !prefs.experience_level) {
    return res.status(400).json({
      status: "error",
      message: "Missing required fields: domain, goal, experience_level",
    });
  }

  const query = `${prefs.domain} ${prefs.goal} ${prefs.career_target || ""}`;
  const prefer = prefs.learning_style ? [prefs.learning_style.toLowerCase()] : [];

  try {
    const [udemy, coursera, fcc, yt] = await Promise.allSettled([
      udemyCrawler(query, { max: 5 }),
      courseraCrawler(query, { max: 5 }),
      freecodecampCrawler(query, { max: 5 }),
      youtubeService(query, { max: 5 }),
    ]);

    const all = [];
    if (udemy.status === "fulfilled") all.push(...udemy.value);
    if (coursera.status === "fulfilled") all.push(...coursera.value);
    if (fcc.status === "fulfilled") all.push(...fcc.value);
    if (yt.status === "fulfilled") all.push(...yt.value);

    const normalized = all.map(normalize);
    const ranked = ranker(normalized, { prefer });

    res.json({
      status: "success",
      query_summary: {
        domain: prefs.domain,
        goal: prefs.goal,
        experience_level: prefs.experience_level,
        course_type: prefs.course_type,
        career_target: prefs.career_target,
      },
      recommendations: ranked.slice(0, 8),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "Server Error" });
  }
});

// -----------------------------
// Start Server
// -----------------------------
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
