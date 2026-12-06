import { PDFParse } from "pdf-parse";

export async function extractPdfText(buffer: Buffer): Promise<string> {
  const parser = new PDFParse({ data: new Uint8Array(buffer) });
  try {
    const result = await parser.getText();
    // result.text includes generated page markers even when the PDF has no text.
    const text = result.pages.map((page) => page.text).join("\n").trim();
    if (!text) {
      throw new Error("PDF tidak memiliki teks yang dapat dibaca. Gunakan PDF berteks, bukan hasil pindai.");
    }
    return text.slice(0, 30000);
  } finally {
    await parser.destroy();
  }
}
