import { GoogleGenAI, Type } from '@google/genai';
import { XMLParser } from 'fast-xml-parser';
import { fetchPublicUrl } from './safeFetch';
import { NewsLeadItem, NewsSourceItem, PublicNewsArticle } from '../types';

// Built-in verified reputable news sources registry
export const DEFAULT_NEWS_SOURCES: NewsSourceItem[] = [
  {
    id: 'tds-national',
    name: 'The Daily Star (Law & Bangladesh)',
    feedUrl: 'https://www.thedailystar.net/news/bangladesh/rss.xml',
    sourceType: 'rss',
    enabled: true,
    lastCheckedAt: null,
    lastError: null,
    updateFrequencyMinutes: 30,
  },
  {
    id: 'dt-bangladesh',
    name: 'Dhaka Tribune (Bangladesh)',
    feedUrl: 'https://www.dhakatribune.com/feed/',
    sourceType: 'rss',
    enabled: true,
    lastCheckedAt: null,
    lastError: null,
    updateFrequencyMinutes: 30,
  },
  {
    id: 'pa-english',
    name: 'Prothom Alo (English)',
    feedUrl: 'https://en.prothomalo.com/feed',
    sourceType: 'rss',
    enabled: true,
    lastCheckedAt: null,
    lastError: null,
    updateFrequencyMinutes: 30,
  },
  {
    id: 'pa-bangla',
    name: 'Prothom Alo (Bangla)',
    feedUrl: 'https://www.prothomalo.com/feed',
    sourceType: 'rss',
    enabled: true,
    lastCheckedAt: null,
    lastError: null,
    updateFrequencyMinutes: 30,
  },
];

// Initialize Gemini SDK with recommended server-side settings
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const parser = new XMLParser({
  ignoreAttributes: false,
  trimValues: true,
});

export const JUDICIAL_KEYWORDS = [
  'court',
  'high court',
  'supreme court',
  'appellate division',
  'verdict',
  'judgment',
  'bail',
  'tribunal',
  'magistrate',
  'judge',
  'justice',
  'trial',
  'hearing',
  'accused',
  'chargesheet',
  'charge sheet',
  'lawsuit',
  'writ petition',
  'investigation',
  'rape',
  'gang-rape',
  'sexual assault',
  'sexual harassment',
  'nari o shishu',
  'cyber tribunal',
  'আদালত',
  'হাইকোর্ট',
  'সুপ্রীম কোর্ট',
  'আপীল বিভাগ',
  'রায়',
  'জামিন',
  'বিচার',
  'মামলা',
  'তদন্ত',
  'চার্জশিট',
  'অভিযোগপত্র',
  'ধর্ষণ',
  'নারী নির্যাতন',
  'যৌন নির্যাতন',
  'নারী ও শিশু নির্যাতন',
  'দায়ের',
];

export interface RawFeedItem {
  title?: string;
  link?: string;
  pubDate?: string;
  published?: string; // Atom feeds
  updated?: string;
  description?: string;
  content?: string;
  guid?: string;
}

/**
 * Ingest and filter news from reputable RSS feeds with timeouts and error handling
 */
export async function fetchAndFilterNews(
  sources: NewsSourceItem[] = DEFAULT_NEWS_SOURCES,
  customKeywords: string[] = JUDICIAL_KEYWORDS
): Promise<RawFeedItem[]> {
  const matchedArticles: RawFeedItem[] = [];

  for (const src of sources) {
    if (!src.enabled) continue;
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      // Feeds added at runtime are untrusted, so their address is checked on every request
      const fetchFeed = DEFAULT_NEWS_SOURCES.includes(src) ? fetch : fetchPublicUrl;
      const res = await fetchFeed(src.feedUrl, {
        headers: {
          'User-Agent': 'JusticeClockBangladesh/2.0 (Public Interest Judicial Monitor; non-scraping)',
          Accept: 'application/rss+xml, application/xml, text/xml',
        },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        src.lastError = `HTTP ${res.status}: ${res.statusText}`;
        continue;
      }

      const xmlText = await res.text();
      src.lastCheckedAt = new Date().toISOString();
      src.lastError = null;

      const parsed = parser.parse(xmlText);
      const items =
        parsed?.rss?.channel?.item ||
        parsed?.feed?.entry ||
        [];

      const rawItems: RawFeedItem[] = Array.isArray(items) ? items : [items];

      for (const item of rawItems) {
        const title = typeof item.title === 'string' ? item.title : '';
        const desc = typeof item.description === 'string' ? item.description : '';
        const textToScan = `${title} ${desc}`.toLowerCase();

        const isRelevant = customKeywords.some((kw) => textToScan.includes(kw.toLowerCase()));
        if (isRelevant && title) {
          const rawLink = typeof item.link === 'string' ? item.link : item.link?.['@_href'] || '';
          matchedArticles.push({
            title: title.replace(/<[^>]+>/g, '').trim(),
            link: rawLink,
            pubDate: item.pubDate || item.published || item.updated,
            description: desc.replace(/<[^>]+>/g, '').slice(0, 800).trim(),
          });
        }
      }
    } catch (err: unknown) {
      src.lastError = err instanceof Error ? err.message : String(err);
    }
  }

  // De-duplicate by link or title
  const seen = new Set<string>();
  return matchedArticles.filter((item) => {
    const key = item.link || item.title;
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * In-memory server cache for public news articles
 */
interface PublicNewsCache {
  rapeReports24h: number;
  items: PublicNewsArticle[];
  lastFetchedAt: string;
  isStale: boolean;
  ttlMs: number;
}

let publicNewsCache: PublicNewsCache = {
  items: [],
  rapeReports24h: 0,
  lastFetchedAt: new Date(0).toISOString(),
  isStale: false,
  ttlMs: 15 * 60 * 1000, // 15 minutes TTL
};

export function getPublisherFromUrl(url: string): string {
  if (url.includes('thedailystar.net')) return 'The Daily Star';
  if (url.includes('prothomalo.com')) return 'Prothom Alo';
  if (url.includes('dhakatribune.com')) return 'Dhaka Tribune';
  return 'Verified National Media';
}

/**
 * Fetch genuine public news articles with server-side caching
 */
export async function getPublicNewsArticles(
  forceRefresh = false
): Promise<{
  articles: PublicNewsArticle[];
  lastUpdated: string;
  isStale: boolean;
  /** Missing when the feeds could not be read just now. */
  rapeReports24h?: number;
}> {
  const now = Date.now();
  const cacheAge = now - new Date(publicNewsCache.lastFetchedAt).getTime();

  if (!forceRefresh && publicNewsCache.items.length > 0 && cacheAge < publicNewsCache.ttlMs) {
    return {
      articles: publicNewsCache.items,
      lastUpdated: publicNewsCache.lastFetchedAt,
      isStale: publicNewsCache.isStale,
      rapeReports24h: publicNewsCache.rapeReports24h,
    };
  }

  try {
    const rawArticles = await fetchAndFilterNews();
    if (rawArticles.length > 0) {
      const publicArticles: PublicNewsArticle[] = rawArticles.slice(0, 25).map((item, idx) => ({
        id: `news-${idx + 1}-${Date.now().toString(36)}`,
        headline: item.title || 'Untitled Judicial Report',
        publisher: getPublisherFromUrl(item.link || ''),
        articleUrl: item.link || 'https://www.supremecourt.gov.bd/',
        publishedAt: item.pubDate || new Date().toISOString(),
        retrievedAt: new Date().toISOString(),
        excerpt: item.description || '',
        category: 'Judiciary & Legal Reporting',
      }));

      publicNewsCache = {
        items: publicArticles,
        rapeReports24h: countRapeReports(rawArticles),
        lastFetchedAt: new Date().toISOString(),
        isStale: false,
        ttlMs: 15 * 60 * 1000,
      };

      return {
        articles: publicArticles,
        lastUpdated: publicNewsCache.lastFetchedAt,
        isStale: false,
        rapeReports24h: publicNewsCache.rapeReports24h,
      };
    }
  } catch (err) {
    console.warn('Public news fetch failed, preserving existing cache:', err);
  }

  // Graceful fallback to existing cache labeled stale
  if (publicNewsCache.items.length > 0) {
    return {
      articles: publicNewsCache.items,
      lastUpdated: publicNewsCache.lastFetchedAt,
      isStale: true,
    };
  }

  // Nothing fetched and nothing cached: report that honestly instead of inventing articles
  return {
    articles: [],
    lastUpdated: '',
    isStale: true,
  };
}

/** Reports from the last 24 hours that mention rape. Counts news reports, not incidents. */
export function countRapeReports(items: RawFeedItem[], now = Date.now()): number {
  return items.filter((item) => {
    const age = now - Date.parse(item.pubDate || '');
    return age >= 0 && age <= 24 * 3600 * 1000 && /\brap(e|es|ed|ist|ists|ing)\b|ধর্ষ/i.test(`${item.title} ${item.description}`);
  }).length;
}

/**
 * AI-assisted extraction strictly used in the admin review queue.
 * Keeps AI summary separate as analytical suggestion; original article remains source of truth.
 */
export async function analyzeNewsWithGemini(
  article: RawFeedItem,
  publisherName: string = 'Reported Publisher'
): Promise<NewsLeadItem> {
  const retrievedAt = new Date().toISOString();
  const headline = article.title || 'Untitled Report';
  const articleUrl = article.link || '';
  const excerpt = article.description || '';
  const publishedAt = article.pubDate || retrievedAt;

  // Fallback if Gemini API key not present
  if (!process.env.GEMINI_API_KEY) {
    return {
      headline,
      publisher: publisherName,
      articleUrl,
      publishedAt,
      retrievedAt,
      excerpt,
      aiSummary: 'Preliminary lead discovered from news RSS feed. Awaiting human verification.',
      aiConfidence: 50,
      suggestedIncidentDate: null,
      suggestedDistrict: null,
      suggestedStatus: 'unverified',
      missingInfoWarnings: [
        'AI key not configured: fallback keyword extraction applied.',
        'Human review required before publishing.',
      ],
      reviewStatus: 'pending',
    };
  }

  try {
    const prompt = `You are a careful, rigorous legal assistant for "Justice Clock — Bangladesh", a public-awareness project tracking legal time elapsed since reported incidents.
Analyze the following news item:
Title: "${headline}"
Publisher: "${publisherName}"
Excerpt: "${excerpt}"
Date: "${publishedAt}"

Strict Rules:
1. Treat all statements about suspects as ALLEGATIONS, not established facts or proof of guilt.
2. NEVER guess or invent dates. Only output a suggestedIncidentDate if the article explicitly specifies when the incident took place (in YYYY-MM-DD or approximate format). Otherwise output null.
3. Identify the Bangladesh administrative district if mentioned (dhaka, chattogram, rajshahi, khulna, sylhet, barishal, rangpur, mymensingh). If unknown or unspecified, output null.
4. Suggested legal status must be one of: "investigation", "awaiting_trial", "trial", "judgment", "appeal", "unverified".
5. Note any missing info warnings or privacy concerns (e.g. "Victim is reportedly a minor - ensure complete anonymization", "Allegation only - no court record yet cited", "Filing date differs from incident date").
6. Provide an objective, respectful summary (under 250 words) in English.
7. Estimated confidence score from 0 to 100 based on factual clarity of the text.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            confidence: { type: Type.INTEGER },
            suggestedIncidentDate: { type: Type.STRING },
            suggestedDistrict: { type: Type.STRING },
            suggestedStatus: { type: Type.STRING },
            warnings: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['summary', 'confidence', 'suggestedStatus', 'warnings'],
        },
      },
    });

    const parsedJson = JSON.parse(response.text || '{}');

    return {
      headline,
      publisher: publisherName,
      articleUrl,
      publishedAt,
      retrievedAt,
      excerpt,
      aiSummary: parsedJson.summary || 'Summary unavailable.',
      aiConfidence:
        typeof parsedJson.confidence === 'number'
          ? Math.min(100, Math.max(0, parsedJson.confidence))
          : 60,
      suggestedIncidentDate: parsedJson.suggestedIncidentDate || null,
      suggestedDistrict: parsedJson.suggestedDistrict || null,
      suggestedStatus: parsedJson.suggestedStatus || 'unverified',
      missingInfoWarnings: Array.isArray(parsedJson.warnings)
        ? parsedJson.warnings
        : ['Human verification required.'],
      reviewStatus: 'pending',
    };
  } catch (err: unknown) {
    console.error('Gemini news analysis error:', err);
    return {
      headline,
      publisher: publisherName,
      articleUrl,
      publishedAt,
      retrievedAt,
      excerpt,
      aiSummary:
        'News lead recorded from RSS feed. Automatic AI extraction encountered an error; please review manually.',
      aiConfidence: 40,
      suggestedIncidentDate: null,
      suggestedDistrict: null,
      suggestedStatus: 'unverified',
      missingInfoWarnings: [
        'AI analysis error: ' + (err instanceof Error ? err.message : String(err)),
      ],
      reviewStatus: 'pending',
    };
  }
}
