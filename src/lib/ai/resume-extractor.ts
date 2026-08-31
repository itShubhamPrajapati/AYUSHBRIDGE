/**
 * Resume Text Extractor
 * Extracts plain text from uploaded PDF, DOCX, and TXT files.
 * Lightweight, robust, and zero unneeded native dependencies.
 */

export interface ExtractedResume {
  text: string;
  charCount: number;
  fileName: string;
  mimeType: string;
}

/**
 * Extracts plain text from an uploaded file Buffer based on MIME type / extension.
 */
export async function extractTextFromResume(
  buffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<ExtractedResume> {
  if (!buffer || buffer.length === 0) {
    throw new Error("RESUME_EXTRACTION_FAILED: Uploaded file is empty");
  }

  if (buffer.length > 5 * 1024 * 1024) {
    throw new Error("RESUME_EXTRACTION_FAILED: File size exceeds maximum limit of 5 MB");
  }

  const lowerName = fileName.toLowerCase();
  let extracted = "";

  // 1. Plain Text (.txt)
  if (mimeType === "text/plain" || lowerName.endsWith(".txt")) {
    extracted = buffer.toString("utf-8");
  }
  // 2. Microsoft Word (.docx) - Parse XML text nodes
  else if (
    mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    lowerName.endsWith(".docx")
  ) {
    extracted = extractTextFromDocxBuffer(buffer);
  }
  // 3. Portable Document Format (.pdf) - Parse stream text
  else if (mimeType === "application/pdf" || lowerName.endsWith(".pdf")) {
    extracted = extractTextFromPdfBuffer(buffer);
  } else {
    throw new Error(
      "RESUME_EXTRACTION_FAILED: Unsupported document format. Please upload a PDF, DOCX, or TXT file."
    );
  }

  // Clean and normalize extracted text
  const cleaned = extracted
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "") // Remove unprintable control characters
    .replace(/\s+/g, " ")
    .trim();

  if (cleaned.length < 20) {
    throw new Error(
      "RESUME_EXTRACTION_FAILED: Unable to extract readable text from document. Ensure file is not password-protected or image-only."
    );
  }

  return {
    text: cleaned,
    charCount: cleaned.length,
    fileName,
    mimeType,
  };
}

/**
 * Extracts text from DOCX buffer by finding Word XML text tags (<w:t>...</w:t>)
 */
function extractTextFromDocxBuffer(buffer: Buffer): string {
  try {
    const rawString = buffer.toString("binary");
    // Match all <w:t> or <w:t xml:space="..."> tags in document XML streams
    const textTagRegex = /<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g;
    const matches: string[] = [];
    let match: RegExpExecArray | null;

    while ((match = textTagRegex.exec(rawString)) !== null) {
      if (match[1]) {
        matches.push(match[1]);
      }
    }

    if (matches.length > 0) {
      return matches.join(" ");
    }

    // Fallback: extract visible printable strings
    return rawString.replace(/<[^>]+>/g, " ").replace(/[^\x20-\x7E\n]/g, " ");
  } catch (err) {
    throw new Error(`RESUME_EXTRACTION_FAILED: DOCX processing failed (${err instanceof Error ? err.message : String(err)})`);
  }
}

/**
 * Extracts text from PDF buffer by parsing text objects and strings
 */
function extractTextFromPdfBuffer(buffer: Buffer): string {
  try {
    const raw = buffer.toString("latin1");
    const textPieces: string[] = [];

    // Extract text in PDF text operators: (Text) Tj, [(T) (e) (x) (t)] TJ, etc.
    const tjRegex = /\(([^)]+)\)\s*Tj/g;
    let match: RegExpExecArray | null;

    while ((match = tjRegex.exec(raw)) !== null) {
      if (match[1]) {
        textPieces.push(decodePdfString(match[1]));
      }
    }

    // Also match array-based TJ operators: [ (Text) 12 (More) ] TJ
    const arrayTjRegex = /\[([^\]]+)\]\s*TJ/g;
    while ((match = arrayTjRegex.exec(raw)) !== null) {
      if (match[1]) {
        const innerRegex = /\(([^)]+)\)/g;
        let innerMatch: RegExpExecArray | null;
        while ((innerMatch = innerRegex.exec(match[1])) !== null) {
          if (innerMatch[1]) {
            textPieces.push(decodePdfString(innerMatch[1]));
          }
        }
      }
    }

    if (textPieces.length > 0) {
      return textPieces.join(" ");
    }

    // Fallback: extract ASCII text segments longer than 3 chars
    const asciiSegments = raw.match(/[A-Za-z0-9,.\-_/ ]{4,}/g);
    if (asciiSegments && asciiSegments.length > 0) {
      return asciiSegments.join(" ");
    }

    return "";
  } catch (err) {
    throw new Error(`RESUME_EXTRACTION_FAILED: PDF parsing failed (${err instanceof Error ? err.message : String(err)})`);
  }
}

function decodePdfString(str: string): string {
  return str
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, "\r")
    .replace(/\\t/g, "\t")
    .replace(/\\\(/g, "(")
    .replace(/\\\)/g, ")")
    .replace(/\\\\/g, "\\");
}
