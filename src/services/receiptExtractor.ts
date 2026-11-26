import { ExpenseCategory } from '../types/expense';
import { parseCurrencyToCents } from '../utils/currency';

export interface ExtractedLineItem {
  id: string;
  name: string;
  price: number;
}

export interface ExtractionResult {
  isReceipt: boolean;
  rejectionReason?: string;
  mode: 'live-api' | 'sample-preset' | 'offline-blocked';
  merchantName: string;
  date: string; // e.g., "Nov 24, 2026"
  category: 'Food & Dining' | 'Groceries' | 'Transport' | 'Shopping' | 'Utilities' | 'Other';
  items: ExtractedLineItem[];
}

export interface ExtractOptions {
  isSamplePreset?: boolean;
  sampleType?: 'cafe-kumbuk' | 'groceries' | 'invalid-photo';
  base64?: string | null;
  mimeType?: string;
}

export interface SampleReceiptOption {
  sampleType: 'cafe-kumbuk' | 'groceries' | 'invalid-photo';
  label: string;
  subtitle: string;
  category: ExpenseCategory;
}

export const SAMPLE_RECEIPT_PRESETS: SampleReceiptOption[] = [
  {
    sampleType: 'cafe-kumbuk',
    label: 'Cafe Kumbuk',
    subtitle: 'Brunch · 3 items · $28.50',
    category: 'Food & Dining',
  },
  {
    sampleType: 'groceries',
    label: 'Keells Super',
    subtitle: 'Groceries · 4 items · $42.75',
    category: 'Groceries',
  },
  {
    sampleType: 'invalid-photo',
    label: 'Non-Receipt Photo',
    subtitle: 'Test rejection · Selfie / random image',
    category: 'Other',
  },
];

type ResultCategory = ExtractionResult['category'];

const ALLOWED_CATEGORIES: ResultCategory[] = [
  'Food & Dining',
  'Groceries',
  'Transport',
  'Shopping',
  'Utilities',
  'Other',
];

interface VisionReceiptResponse {
  isReceipt?: boolean;
  confidence?: number;
  rejectionReason?: string | null;
  merchantName?: string;
  date?: string;
  category?: string;
  items?: { name?: string; price?: number | string }[];
}

const VISION_EXTRACTION_PROMPT = `You are a strict receipt & invoice validator and extractor.
Analyze the provided image and determine whether it is a valid purchase receipt, bill, or invoice.

If the image is NOT a receipt, bill, or invoice (for example: a selfie, portrait, meme, animal, landscape, random object, chat screenshot, or unreadable/blank image), set "isReceipt": false, "confidence" below 0.3, and provide a short "rejectionReason".

Return ONLY valid JSON matching this exact schema (no markdown fences):
{
  "isReceipt": boolean,
  "confidence": number,
  "rejectionReason": string | null,
  "merchantName": string,
  "date": string,
  "category": "Food & Dining" | "Groceries" | "Transport" | "Shopping" | "Utilities" | "Other",
  "items": [{ "name": string, "price": number }]
}

Rules:
- "date" should be formatted as "MMM D, YYYY" (e.g. "Nov 24, 2026"). If unclear or missing, return "".
- "merchantName" should be "" if unclear or missing.
- "category" should be "" if unclear or missing.
- "items" must list each line item with its name and numeric price (positive number). If no items or prices are readable, return [].`;

function normalizeCategory(input?: string): ResultCategory {
  if (!input) return 'Other';
  const match = ALLOWED_CATEGORIES.find(
    (c) => c.toLowerCase() === input.trim().toLowerCase()
  );
  if (match) return match;
  const lower = input.toLowerCase();
  if (lower.includes('food') || lower.includes('dining') || lower.includes('cafe') || lower.includes('restaurant')) {
    return 'Food & Dining';
  }
  if (lower.includes('grocer') || lower.includes('market') || lower.includes('super')) {
    return 'Groceries';
  }
  if (lower.includes('transport') || lower.includes('uber') || lower.includes('taxi') || lower.includes('fuel')) {
    return 'Transport';
  }
  if (lower.includes('shop') || lower.includes('retail')) {
    return 'Shopping';
  }
  if (lower.includes('util') || lower.includes('bill') || lower.includes('electric')) {
    return 'Utilities';
  }
  return 'Other';
}

function makeRejectedResult(
  mode: ExtractionResult['mode'],
  rejectionReason: string
): ExtractionResult {
  return {
    isReceipt: false,
    rejectionReason,
    mode,
    merchantName: '',
    date: '',
    category: 'Other',
    items: [],
  };
}

async function imageUriToBase64(uri: string): Promise<{ base64: string; mimeType: string }> {
  const response = await fetch(uri);
  const blob = await response.blob();
  const mimeType = blob.type || 'image/jpeg';

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Failed to read image data'));
        return;
      }
      const commaIndex = result.indexOf(',');
      const base64 = commaIndex >= 0 ? result.slice(commaIndex + 1) : result;
      resolve({ base64, mimeType });
    };
    reader.onerror = () => reject(new Error('Failed to encode image as base64'));
    reader.readAsDataURL(blob);
  });
}

function validateAndMapVisionResponse(parsed: VisionReceiptResponse): ExtractionResult {
  const confidence = typeof parsed.confidence === 'number' ? parsed.confidence : 0;

  if (parsed.isReceipt === false || confidence < 0.5) {
    return makeRejectedResult(
      'live-api',
      "This doesn't look like a receipt or bill. Please try another photo."
    );
  }

  const merchantName = String(parsed.merchantName ?? '').trim();
  const date = String(parsed.date ?? '').trim();
  const rawCategory = String(parsed.category ?? '').trim();

  const rawItems = Array.isArray(parsed.items) ? parsed.items : [];
  const items: ExtractedLineItem[] = rawItems
    .map((item, idx) => {
      const hasPrice =
        item.price !== undefined &&
        item.price !== null &&
        String(item.price).trim() !== '';
      const priceCents =
        typeof item.price === 'number'
          ? Math.round(item.price * 100)
          : parseCurrencyToCents(String(item.price ?? '')) ?? -1;
      return {
        id: `api-item-${Date.now()}-${idx}`,
        name: String(item.name ?? '').trim(),
        price: hasPrice && priceCents >= 0 ? priceCents / 100 : -1,
      };
    })
    .filter((i) => i.name.length > 0 && i.price >= 0);

  const hasValidLineItems =
    items.length > 0 &&
    items.length === rawItems.length &&
    items.every((i) => i.name.length > 0 && i.price > 0);
  const totalAmount = items.reduce((sum, i) => sum + Math.round(i.price * 100), 0);

  const missingFields: string[] = [];
  if (!merchantName) missingFields.push('Merchant Name');
  if (!date) missingFields.push('Date');
  if (!rawCategory) missingFields.push('Category');
  if (!hasValidLineItems) missingFields.push('Line Items (name & price)');
  if (totalAmount <= 0) missingFields.push('Total Amount');

  if (missingFields.length > 0) {
    return makeRejectedResult(
      'live-api',
      `Some details are missing from this receipt: ${missingFields.join(', ')}. Please try a clearer photo.`
    );
  }

  return {
    isReceipt: true,
    mode: 'live-api',
    merchantName,
    date,
    category: normalizeCategory(rawCategory),
    items,
  };
}

async function tryGeminiExtraction(
  base64Image: string,
  mimeType: string
): Promise<ExtractionResult | null> {
  const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) return null;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: VISION_EXTRACTION_PROMPT },
              {
                inlineData: {
                  mimeType: mimeType || 'image/jpeg',
                  data: base64Image,
                },
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
        },
      }),
    }
  );

  if (!response.ok) {
    return makeRejectedResult(
      'live-api',
      "We couldn't read this photo right now. Please try again."
    );
  }

  const payload = await response.json();
  const rawText: string | undefined = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    return makeRejectedResult(
      'live-api',
      "We couldn't read this photo right now. Please try again."
    );
  }

  const parsed: VisionReceiptResponse = JSON.parse(
    rawText.replace(/```json|```/g, '').trim()
  );
  return validateAndMapVisionResponse(parsed);
}

async function tryOpenAIExtraction(
  base64Image: string,
  mimeType: string
): Promise<ExtractionResult | null> {
  const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY;
  if (!apiKey) return null;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: VISION_EXTRACTION_PROMPT },
            {
              type: 'image_url',
              image_url: {
                url: `data:${mimeType || 'image/jpeg'};base64,${base64Image}`,
              },
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    return makeRejectedResult(
      'live-api',
      "We couldn't read this photo right now. Please try again."
    );
  }

  const payload = await response.json();
  const rawText: string | undefined = payload?.choices?.[0]?.message?.content;
  if (!rawText) {
    return makeRejectedResult(
      'live-api',
      "We couldn't read this photo right now. Please try again."
    );
  }

  const parsed: VisionReceiptResponse = JSON.parse(rawText);
  return validateAndMapVisionResponse(parsed);
}

export function hasLiveExtractionKey(): boolean {
  return Boolean(
    process.env.EXPO_PUBLIC_GEMINI_API_KEY || process.env.EXPO_PUBLIC_OPENAI_API_KEY
  );
}

function getSamplePresetResult(
  sampleType: ExtractOptions['sampleType'] = 'cafe-kumbuk'
): ExtractionResult {
  if (sampleType === 'invalid-photo') {
    return makeRejectedResult(
      'sample-preset',
      "This doesn't look like a receipt or bill. Please try another photo."
    );
  }

  if (sampleType === 'groceries') {
    return {
      isReceipt: true,
      mode: 'sample-preset',
      merchantName: 'Keells Super',
      date: 'Nov 25, 2026',
      category: 'Groceries',
      items: [
        { id: `sample-${Date.now()}-1`, name: 'Organic Almond Milk', price: 5.95 },
        { id: `sample-${Date.now()}-2`, name: 'Sourdough Loaf', price: 6.8 },
        { id: `sample-${Date.now()}-3`, name: 'Hass Avocados (4pk)', price: 8.5 },
        { id: `sample-${Date.now()}-4`, name: 'Free-Range Eggs & Produce', price: 21.5 },
      ],
    };
  }

  return {
    isReceipt: true,
    mode: 'sample-preset',
    merchantName: 'Cafe Kumbuk',
    date: 'Nov 24, 2026',
    category: 'Food & Dining',
    items: [
      { id: `sample-${Date.now()}-1`, name: 'Avocado toast', price: 14.0 },
      { id: `sample-${Date.now()}-2`, name: 'Cappuccino', price: 6.5 },
      { id: `sample-${Date.now()}-3`, name: 'Banana pancakes', price: 8.0 },
    ],
  };
}

/**
 * Single hybrid entry point for receipt extraction:
 * - sample-preset: explicit demo presets (including invalid-photo rejection test)
 * - live-api: Gemini or OpenAI Vision extraction with strict receipt & field validation
 * - offline-blocked: blocks real photo uploads when no API key is configured
 */
export async function extractReceipt(
  imageUri?: string,
  options?: ExtractOptions
): Promise<ExtractionResult> {
  if (options?.isSamplePreset) {
    await new Promise((resolve) => setTimeout(resolve, 1400));
    return getSamplePresetResult(options.sampleType);
  }

  if (!hasLiveExtractionKey()) {
    await new Promise((resolve) => setTimeout(resolve, 900));
    return makeRejectedResult(
      'offline-blocked',
      "Automatic receipt scanning isn't set up yet. You can try a sample receipt instead."
    );
  }

  if (!imageUri && !options?.base64) {
    return makeRejectedResult(
      'live-api',
      "We couldn't read this photo. Please try another picture of your receipt."
    );
  }

  try {
    let base64 = options?.base64 ?? null;
    let mimeType = options?.mimeType ?? 'image/jpeg';

    if (!base64 && imageUri) {
      const encoded = await imageUriToBase64(imageUri);
      base64 = encoded.base64;
      mimeType = encoded.mimeType;
    }

    if (!base64) {
      return makeRejectedResult(
        'live-api',
        "We couldn't read this photo. Please try another picture of your receipt."
      );
    }

    if (process.env.EXPO_PUBLIC_GEMINI_API_KEY) {
      const result = await tryGeminiExtraction(base64, mimeType);
      if (result) return result;
    }

    if (process.env.EXPO_PUBLIC_OPENAI_API_KEY) {
      const result = await tryOpenAIExtraction(base64, mimeType);
      if (result) return result;
    }

    return makeRejectedResult(
      'live-api',
      "We couldn't read this photo right now. Please try again."
    );
  } catch {
    return makeRejectedResult(
      'live-api',
      "We couldn't read this photo right now. Please try again."
    );
  }
}
