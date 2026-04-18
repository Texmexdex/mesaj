/**
 * app.js
 * Main application logic — wires up the UI to shorthand.js and translate.js
 */

// ── DOM refs ──────────────────────────────────────────────────────────────────
const inputText       = document.getElementById("inputText");
const translateBtn    = document.getElementById("translateBtn");
const clearBtn        = document.getElementById("clearBtn");
const btnText         = translateBtn.querySelector(".btn-text");
const btnSpinner      = translateBtn.querySelector(".btn-spinner");

const shorthandCard   = document.getElementById("shorthandCard");
const shorthandResult = document.getElementById("shorthandResult");

const translationCard   = document.getElementById("translationCard");
const translationResult = document.getElementById("translationResult");

const errorCard  = document.getElementById("errorCard");
const errorText  = document.getElementById("errorText");

const copyBtn = document.getElementById("copyBtn");

const referenceToggle = document.getElementById("referenceToggle");
const referenceBody   = document.getElementById("referenceBody");
const referenceSearch = document.getElementById("referenceSearch");
const referenceGrid   = document.getElementById("referenceGrid");

// ── State ─────────────────────────────────────────────────────────────────────
let isLoading = false;

// ── Translate handler ─────────────────────────────────────────────────────────
async function handleTranslate() {
  const raw = inputText.value.trim();
  if (!raw) {
    showError("Please paste or type a message first.");
    return;
  }

  setLoading(true);
  hideAll();

  try {
    // Step 1: expand shorthand
    const { expanded, htmlHighlighted, count } = expandShorthand(raw);

    // Show shorthand card
    shorthandResult.innerHTML = htmlHighlighted;
    shorthandCard.hidden = false;

    // Step 2: translate expanded text
    const creole = await translateToCreole(expanded);

    // Show translation card
    translationResult.textContent = creole;
    translationCard.hidden = false;

  } catch (err) {
    showError(err.message || "Something went wrong. Please try again.");
  } finally {
    setLoading(false);
  }
}

// ── Copy handler ──────────────────────────────────────────────────────────────
async function handleCopy() {
  const text = translationResult.textContent;
  if (!text) return;

  try {
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = "✅ Copied!";
    setTimeout(() => { copyBtn.textContent = "📋 Kopye"; }, 2000);
  } catch (_) {
    // Fallback for older browsers
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    copyBtn.textContent = "✅ Copied!";
    setTimeout(() => { copyBtn.textContent = "📋 Kopye"; }, 2000);
  }
}

// ── Reference panel ───────────────────────────────────────────────────────────
function buildReferenceGrid(filter = "") {
  const items = getShorthandList();
  const q = filter.toLowerCase().trim();

  const filtered = q
    ? items.filter(i =>
        i.abbr.includes(q) ||
        i.meaning.toLowerCase().includes(q)
      )
    : items;

  referenceGrid.innerHTML = "";

  if (filtered.length === 0) {
    referenceGrid.innerHTML = `<p style="color:var(--text-muted);font-size:0.85rem;grid-column:1/-1">No matches found.</p>`;
    return;
  }

  filtered.forEach(({ abbr, meaning }) => {
    const div = document.createElement("div");
    div.className = "ref-item";
    div.innerHTML = `
      <div class="ref-abbr">${escapeHtml(abbr)}</div>
      <div class="ref-meaning">${escapeHtml(meaning)}</div>
    `;
    // Click to insert into input
    div.addEventListener("click", () => {
      const cur = inputText.value;
      inputText.value = cur ? cur + " " + abbr : abbr;
      inputText.focus();
    });
    referenceGrid.appendChild(div);
  });
}

referenceToggle.addEventListener("click", () => {
  const isOpen = referenceToggle.getAttribute("aria-expanded") === "true";
  referenceToggle.setAttribute("aria-expanded", String(!isOpen));
  referenceBody.hidden = isOpen;
  if (!isOpen && referenceGrid.children.length === 0) {
    buildReferenceGrid();
  }
});

referenceSearch.addEventListener("input", () => {
  buildReferenceGrid(referenceSearch.value);
});

// ── Helpers ───────────────────────────────────────────────────────────────────
function setLoading(state) {
  isLoading = state;
  translateBtn.disabled = state;
  btnText.hidden = state;
  btnSpinner.hidden = !state;
  if (state) btnSpinner.textContent = "⏳ Translating…";
}

function hideAll() {
  shorthandCard.hidden = true;
  translationCard.hidden = true;
  errorCard.hidden = true;
}

function showError(msg) {
  errorText.textContent = msg;
  errorCard.hidden = false;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ── Event listeners ───────────────────────────────────────────────────────────
translateBtn.addEventListener("click", handleTranslate);
copyBtn.addEventListener("click", handleCopy);

clearBtn.addEventListener("click", () => {
  inputText.value = "";
  hideAll();
  inputText.focus();
});

// Allow Ctrl+Enter / Cmd+Enter to translate
inputText.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    e.preventDefault();
    if (!isLoading) handleTranslate();
  }
});

// ── Init ──────────────────────────────────────────────────────────────────────
inputText.focus();
