/**
 * translate.js
 * Calls the Hugging Face Inference API (anonymous / no token required)
 * using the Helsinki-NLP/opus-mt-en-ht model for English → Haitian Creole.
 *
 * Anonymous tier: free, no API key, but may have cold-start delays (~10-20s)
 * on first request. Subsequent requests are faster.
 */

const HF_MODEL = "Helsinki-NLP/opus-mt-en-ht";
const HF_API_URL = `https://api-inference.huggingface.co/models/${HF_MODEL}`;

/**
 * Translate English text to Haitian Creole.
 * @param {string} text - Plain English text (shorthand already expanded)
 * @returns {Promise<string>} - Translated Haitian Creole text
 */
async function translateToCreole(text) {
  if (!text || !text.trim()) throw new Error("No text to translate.");

  // HF Inference API payload
  const payload = {
    inputs: text.trim(),
    options: {
      wait_for_model: true,   // wait instead of returning 503 on cold start
      use_cache: true
    }
  };

  let response;
  try {
    response = await fetch(HF_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
        // No Authorization header — anonymous tier
      },
      body: JSON.stringify(payload)
    });
  } catch (networkErr) {
    throw new Error(
      "Could not reach the translation service. Please check your internet connection."
    );
  }

  if (!response.ok) {
    let errMsg = `Translation service error (${response.status}).`;

    if (response.status === 503) {
      errMsg = "The translation model is loading — this can take up to 20 seconds on first use. Please try again in a moment.";
    } else if (response.status === 429) {
      errMsg = "Too many requests. Please wait a moment and try again.";
    } else {
      try {
        const errBody = await response.json();
        if (errBody?.error) errMsg = `Translation error: ${errBody.error}`;
      } catch (_) {}
    }

    throw new Error(errMsg);
  }

  let data;
  try {
    data = await response.json();
  } catch (_) {
    throw new Error("Received an unexpected response from the translation service.");
  }

  // Response is an array: [{ translation_text: "..." }]
  if (Array.isArray(data) && data[0]?.translation_text) {
    return data[0].translation_text;
  }

  // Sometimes returns a single object
  if (data?.translation_text) {
    return data.translation_text;
  }

  throw new Error("Translation returned an empty result. Please try again.");
}
