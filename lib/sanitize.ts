// Scrub text before it is sent to the model API. Fetched pages, PDFs and
// scraped posts can carry characters that make the request body unparseable
// on the server side (observed in production: "request body is not valid
// JSON: unexpected end of hex escape"). Remove control characters, broken
// surrogate halves, and null bytes; keep ordinary newlines and tabs.
export function sanitizeForModel(text: string): string {
  if (!text) return "";
  return (
    text
      // drop C0/C1 control characters except \n \r \t
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, "")
      // drop lone high surrogates (not followed by a low surrogate)
      .replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/g, "")
      // drop lone low surrogates (not preceded by a high surrogate)
      .replace(/(^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "$1")
      // drop Unicode non-characters and BOMs that some PDFs emit
      .replace(/[￾￿﻿]/g, "")
  );
}
