/**
 * AI service. Talks to any OpenAI-compatible chat completions endpoint.
 * If `AI_API_KEY` is missing, every public function resolves to a clear
 * "AI features are currently unavailable" payload — no exceptions thrown.
 */
const env = require('../config/env');

const DISCLAIMER =
  'This is an AI-generated assist based on the case materials available. ' +
  'It is not legal advice and does not replace a qualified lawyer.';

const isConfigured = Boolean(env.ai.apiKey);

const callLLM = async (systemPrompt, userPrompt) => {
  if (!isConfigured) {
    return {
      ok: false,
      reason: 'unavailable',
      message: 'AI features are currently unavailable. Please configure the AI service.',
    };
  }
  try {
    // Normalize the configured base URL so a trailing slash in AI_BASE_URL
    // (e.g. ".../openai/") does not produce "//chat/completions" and cause a 404.
    const baseUrl = (env.ai.baseUrl || '').replace(/\/+$/, '');
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.ai.apiKey}`,
      },
      body: JSON.stringify({
        model: env.ai.model,
        temperature: 0.2,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    if (!response.ok) {
      const errText = await response.text();
      return { ok: false, reason: 'http', message: `AI provider error (${response.status})`, raw: errText };
    }
    const data = await response.json();
    // Some OpenAI-compatible providers place content under different keys
    // (e.g. text-completion APIs, Anthropic-style proxies, or models that
    // return structured output). Walk the common locations before giving up.
    const choice = data?.choices?.[0] || {};
    const message = choice.message || {};
    const content =
      message.content ??
      choice.text ??
      choice.content ??
      choice.delta?.content ??
      data?.content?.[0]?.text ??
      data?.output_text ??
      '';
    if (typeof content === 'string' && content.trim().length > 0) {
      return { ok: true, content };
    }
    return {
      ok: false,
      reason: 'empty',
      message: 'AI provider returned an empty response. Check the model name and that the API key has access to it.',
    };
  } catch (err) {
    return { ok: false, reason: 'network', message: err.message };
  }
};

const safeParseJson = (text) => {
  try {
    // Extract the first JSON block if the model wrapped it
    const m = text.match(/\{[\s\S]*\}/);
    const candidate = m ? m[0] : text;
    return JSON.parse(candidate);
  } catch {
    return null;
  }
};

const buildSourceContext = (caseDoc, documents) => {
  let ctx = `Case: ${caseDoc.caseNumber} — ${caseDoc.title}\n`;
  ctx += `Type: ${caseDoc.caseType}\nStatus: ${caseDoc.status}\nPriority: ${caseDoc.priority}\n`;
  ctx += `Client: ${caseDoc.client?.name || 'N/A'}\nLawyer: ${caseDoc.assignedLawyer?.name || 'N/A'}\n`;
  if (caseDoc.description) ctx += `Description: ${caseDoc.description}\n`;
  ctx += '\n--- Available documents (use ONLY this information) ---\n';
  documents.forEach((d, i) => {
    const preview = (d.extractedText || '').slice(0, 3000);
    ctx += `\n[${i + 1}] ${d.originalName} (${d.fileType})\n${preview}\n`;
  });
  return ctx;
};

const summarizeDocument = async (doc) => {
  const text = (doc.extractedText || '').trim();
  if (!text) {
    return {
      ok: false,
      message:
        'This document does not contain machine-readable text. OCR support is required for this document.',
    };
  }
  const system = `You are a legal-document assistant. You summarize documents for organizational use. You never give legal advice. You only report what is present in the document. Always prefix your response with: "${DISCLAIMER}"`;
  const user = `Summarize the following document in the following JSON shape (be precise, use empty arrays when not present):
{
 "caseOverview": "",
 "mainParties": [],
 "mainIssue": "",
 "importantFacts": [],
 "importantDates": [],
 "keyClaims": [],
 "keyEvidence": [],
 "importantPoints": [],
 "shortSummary": ""
}
Document text:
${text.slice(0, 12000)}`;
  const r = await callLLM(system, user);
  if (!r.ok) return r;
  const parsed = safeParseJson(r.content) || { shortSummary: r.content };
  return { ok: true, summary: parsed, raw: r.content, disclaimer: DISCLAIMER };
};

const analyzeDocument = async (doc) => {
  const text = (doc.extractedText || '').trim();
  if (!text) {
    return {
      ok: false,
      message:
        'This document does not contain machine-readable text. OCR support is required for this document.',
    };
  }
  const system = `You are a legal-document analysis assistant. You extract structured information from documents for organizational use. You never provide legal advice. Always prefix your response with: "${DISCLAIMER}"`;
  const user = `Return ONLY JSON of this shape:
{
 "parties": [],
 "dates": [],
 "caseNumbers": [],
 "locations": [],
 "organizations": [],
 "claims": [],
 "importantEvents": [],
 "keyClauses": [],
 "importantEvidence": []
}
Document text:
${text.slice(0, 12000)}`;
  const r = await callLLM(system, user);
  if (!r.ok) return r;
  const parsed = safeParseJson(r.content) || {};
  return { ok: true, analysis: parsed, disclaimer: DISCLAIMER };
};

const askCase = async (caseDoc, question, documents) => {
  const ctx = buildSourceContext(caseDoc, documents);
  const system = `You are a case-assist AI for lawyers and staff. You answer ONLY using the case materials provided in the user message. If the information is not in those materials, say so clearly. You never invent facts. You never provide definitive legal advice. Always prefix the answer with: "${DISCLAIMER}"`;
  const user = `${ctx}\n\nQuestion: ${question}`;
  const r = await callLLM(system, user);
  if (!r.ok) return r;
  return { ok: true, answer: r.content, disclaimer: DISCLAIMER };
};

const extractInformation = async (caseDoc, documents, fields) => {
  const ctx = buildSourceContext(caseDoc, documents);
  const system = `You extract specific information from a case. Only return JSON with the requested keys. Use empty strings/arrays when not present. Always include a "disclaimer" key.`;
  const user = `${ctx}\n\nExtract these fields into JSON: ${fields.join(', ')}`;
  const r = await callLLM(system, user);
  if (!r.ok) return r;
  const parsed = safeParseJson(r.content) || { raw: r.content };
  return { ok: true, data: { ...parsed, disclaimer: DISCLAIMER } };
};

module.exports = {
  isConfigured,
  DISCLAIMER,
  summarizeDocument,
  analyzeDocument,
  askCase,
  extractInformation,
};
