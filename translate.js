/**
 * translate.js
 * Uses the MyMemory Translation API — completely free, no API key required,
 * works directly from the browser (no CORS issues).
 *
 * Docs: https://mymemory.translated.net/doc/spec.php
 * Limit: 5,000 chars/day anonymous (plenty for text messages)
 * Language pair: en|ht  (English → Haitian Creole)
 */

const MYMEMORY_URL = "https://api.mymemory.translated.net/get";

/**
 * Translate English text to Haitian Creole.
 * @param {string} text - Plain English text (shorthand already expanded)
 * @returns {Promise<string>} - Translated Haitian Creole text
 */
async function translateToCreole(text) {
  if (!text || !text.trim()) throw new Error("No text to translate.");

  const trimmed = text.trim();

  // MyMemory has a 500-byte limit per request — split long texts into sentences
  const chunks = splitIntoChunks(trimmed, 480);
  const translated = [];

  for (const chunk of chunks) {
    const result = await translateChunk(chunk);
    translated.push(result);
  }

  return translated.join(" ");
}

/**
 * Translate a single chunk (≤500 bytes).
 * @param {string} chunk
 * @returns {Promise<string>}
 */
async function translateChunk(chunk) {
  const params = new URLSearchParams({
    q: chunk,
    langpair: "en|ht",
    mt: "1"
  });

  let response;
  try {
    response = await fetch(`${MYMEMORY_URL}?${params.toString()}`);
  } catch (networkErr) {
    throw new Error(
      "Could not reach the translation service. Please check your internet connection."
    );
  }

  if (!response.ok) {
    throw new Error(`Translation service error (${response.status}). Please try again.`);
  }

  let data;
  try {
    data = await response.json();
  } catch (_) {
    throw new Error("Received an unexpected response from the translation service.");
  }

  // MyMemory response shape: { responseStatus: 200, responseData: { translatedText: "..." }, ... }
  if (data?.responseStatus === 200 && data?.responseData?.translatedText) {
    const result = data.responseData.translatedText;

    // MyMemory sometimes returns "PLEASE SELECT TWO DISTINCT LANGUAGES" on error
    if (result.toUpperCase().includes("PLEASE SELECT")) {
      throw new Error("Translation failed — language pair not supported. Please try again.");
    }

    // MyMemory returns "MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY."
    if (result.toUpperCase().includes("MYMEMORY WARNING")) {
      throw new Error(
        "Daily translation limit reached (5,000 characters/day on the free tier). Try again tomorrow, or use a different network/device."
      );
    }

    return result;
  }

  // Non-200 status in body
  if (data?.responseStatus && data.responseStatus !== 200) {
    throw new Error(
      `Translation error: ${data?.responseDetails || "Unknown error"}. Please try again.`
    );
  }

  throw new Error("Translation returned an empty result. Please try again.");
}

/**
 * Split text into chunks that fit within byteLimit bytes (UTF-8).
 * Tries to split on sentence boundaries first, then word boundaries.
 * @param {string} text
 * @param {number} byteLimit
 * @returns {string[]}
 */
function splitIntoChunks(text, byteLimit) {
  const encoder = new TextEncoder();

  // If it fits in one chunk, just return it
  if (encoder.encode(text).length <= byteLimit) {
    return [text];
  }

  // Split on sentence-ending punctuation
  const sentences = text.match(/[^.!?]+[.!?]*/g) || [text];
  const chunks = [];
  let current = "";

  for (const sentence of sentences) {
    const candidate = current ? current + " " + sentence.trim() : sentence.trim();
    if (encoder.encode(candidate).length <= byteLimit) {
      current = candidate;
    } else {
      if (current) chunks.push(current.trim());
      // If a single sentence is too long, split on words
      if (encoder.encode(sentence).length > byteLimit) {
        const words = sentence.trim().split(/\s+/);
        let wordChunk = "";
        for (const word of words) {
          const wc = wordChunk ? wordChunk + " " + word : word;
          if (encoder.encode(wc).length <= byteLimit) {
            wordChunk = wc;
          } else {
            if (wordChunk) chunks.push(wordChunk.trim());
            wordChunk = word;
          }
        }
        if (wordChunk) current = wordChunk;
        else current = "";
      } else {
        current = sentence.trim();
      }
    }
  }

  if (current) chunks.push(current.trim());
  return chunks.filter(Boolean);
}
