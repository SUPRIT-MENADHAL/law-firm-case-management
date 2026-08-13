/**
 * Extracts plain text from a document buffer. Supports PDF and TXT.
 * DOCX is not parsed here (a heavy dependency) — DOCX is left for OCR /
 * future improvement; we set extractedText to ''.
 */
const extractFromBuffer = async (buffer, mimeType) => {
  try {
    if (mimeType === 'application/pdf') {
      const pdfParse = require('pdf-parse');
      const result = await pdfParse(buffer);
      return (result.text || '').trim();
    }
    if (mimeType === 'text/plain') {
      return buffer.toString('utf8').trim();
    }
    return '';
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[extract] failed', err.message);
    return '';
  }
};

module.exports = { extractFromBuffer };
