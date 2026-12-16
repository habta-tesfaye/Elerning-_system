
import fs from "node:fs/promises";
import { PDFParse } from "pdf-parse";

export interface ExtractedPdfText {
    text: string;
    totalPages: number;
    pages: {
        pageNumber: number;
        text: string;
    }[];
}

export async function extractPdfText(
    filePath: string
): Promise<ExtractedPdfText> {

    // Check whether the PDF file exists.
    try {
        await fs.access(filePath);
    } catch {
        throw new Error("PDF file not found");
    }

    // Read the uploaded PDF.
    const fileBuffer = await fs.readFile(filePath);

    if (fileBuffer.length === 0) {
        throw new Error("PDF file is empty");
    }

    // Create the PDF parser.
    const parser = new PDFParse({
        data: fileBuffer
    });

    try {
        // Extract text from the PDF.
        const result = await parser.getText();

        const extractedText = result.text.trim();

        if (!extractedText) {
            throw new Error(
                "No readable text found. This PDF may be scanned and require OCR."
            );
        }

        return {
            text: extractedText,
            totalPages: result.total,
            pages: result.pages.map((page) => ({
                pageNumber: page.num,
                text: page.text
            }))
        };

    } finally {
        // Release PDF parser resources.
        await parser.destroy();
    }
}
