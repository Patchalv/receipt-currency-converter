
import { createWorker } from 'tesseract.js';

// This is a simple OCR implementation for demo purposes
// In a production app, we would use a proper OCR service like Tesseract.js

// Extract text from image using Tesseract OCR
export const extractTextFromImage = async (file: File): Promise<string> => {
  try {
    // Handle PDFs differently (would require pdf.js in production)
    if (file.type === "application/pdf") {
      // Use PDF.js to extract text from all pages
      const pdfjsLib = await import("pdfjs-dist");
      // Set workerSrc to the worker file in public/
      // @ts-ignore
      pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.js";

      const fileReader = new FileReader();
      const fileReadPromise = new Promise<ArrayBuffer>((resolve, reject) => {
        fileReader.onload = () => resolve(fileReader.result as ArrayBuffer);
        fileReader.onerror = reject;
      });
      fileReader.readAsArrayBuffer(file);
      const arrayBuffer = await fileReadPromise;

      // @ts-ignore
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      let text = "";
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        text += content.items.map((item: any) => item.str).join(" ") + "\n";
      }
      return text;
    }

    // Create a URL for the image file
    const imageUrl = URL.createObjectURL(file);

    // Initialize Tesseract worker with correct API usage
    const worker = await createWorker("eng");

    // Recognize text in the image
    const result = await worker.recognize(imageUrl);
    const extractedText = result.data.text;

    // Clean up
    URL.revokeObjectURL(imageUrl);
    await worker.terminate();

    console.log("Extracted text:", extractedText);
    return extractedText;
  } catch (error) {
    console.error("OCR Error:", error);
    throw new Error("Failed to extract text from image");
  }
};

// Extract potential total amounts from text
import { currencies } from "./currency";

export const extractTotalAmount = (text: string): string[] => {
  console.log("Extracting total amount from text:", text);
  // Build regex part for all currency codes (e.g., USD|EUR|GBP)
  const currencyCodes = currencies.map((c) => c.code).join("|");
  // Match both symbols and codes
  const symbolPattern = "[$€£¥]";
  const codePattern = `(?:${currencyCodes})`;
  // Combined pattern for either symbol or code
  const currencyPattern = `${symbolPattern}|${codePattern}`;

  // Log the regex patterns for debugging
  console.log("currencyPattern:", currencyPattern);

  // Priority 3 (highest): Lines with TOTAL, BALANCE, AMOUNT, etc. followed or preceded by currency symbol or code
  // This regex is now case-insensitive and allows anything (non-greedy) between the keyword and the amount
  const totalRegex = new RegExp(
    `(?:TOTAL|BALANCE|AMOUNT|SUM|DUE|CHARGED|SUB[-\\s]?TOTAL|TIP).*?((?:${currencyPattern})\\s*\\d+[.,]?\\d*|\\d+[.,]?\\d*\\s*(?:${currencyPattern}))`,
    "gi"
  );
  console.log("totalRegex:", totalRegex);

  const matches: Array<{ text: string; amount: string; priority: number }> = [];
  let match;
  const lines = text.split("\n");
  for (const line of lines) {
    console.log("Checking line for totalRegex:", line);
    while ((match = totalRegex.exec(line)) !== null) {
      const amountMatch = match[1]?.trim();
      if (amountMatch) {
        console.log("Matched totalRegex:", match[0]);
        matches.push({ text: match[0], amount: amountMatch, priority: 3 });
      }
    }
  }

  // Priority 2: Line items with currency symbol or code (before or after number)
  // This regex is also case-insensitive
  const currencyRegex = new RegExp(
    `((?:${currencyPattern})\\s*\\d+[.,]?\\d*|\\d+[.,]?\\d*\\s*(?:${currencyPattern}))`,
    "gi"
  );
  console.log("currencyRegex:", currencyRegex);
  for (const line of lines) {
    const skipWords = ["ITEM", "QTY", "QUANTITY", "SUBTOTAL", "TAX", "TIP"];
    if (skipWords.some((word) => line.toUpperCase().includes(word))) {
      continue;
    }
    console.log("Checking line for currencyRegex:", line);
    while ((match = currencyRegex.exec(line)) !== null) {
      const amountMatch = (match[1] || match[2])?.trim();
      if (amountMatch && !matches.some((m) => m.amount === amountMatch)) {
        console.log("Matched currencyRegex:", match[0]);
        matches.push({ text: line.trim(), amount: amountMatch, priority: 2 });
      }
    }
  }

  // Sort by priority (highest first)
  matches.sort((a, b) => b.priority - a.priority);

  // Extract unique amounts and their surrounding context
  const uniqueTexts: string[] = [];
  const seenAmounts = new Set();
  for (const match of matches) {
    if (!seenAmounts.has(match.amount)) {
      uniqueTexts.push(match.text);
      seenAmounts.add(match.amount);
    }
  }
  console.log("extractTotalAmount returning:", uniqueTexts);
  return uniqueTexts;
};

export const parseAmount = (amountStr: string): number => {
  // Build regex part for all currency codes (e.g., USD|EUR|GBP)
  const currencyCodes = currencies.map((c) => c.code).join("|")
  // Remove currency symbols, codes, and whitespace
  const cleaned = amountStr.replace(
    new RegExp(`[$€£¥\s]|(?:${currencyCodes})`, "gi"),
    ""
  );

  // Convert to number, handling both period and comma as decimal separators
  if (cleaned.includes(",") && !cleaned.includes(".")) {
    // European format (1.234,56)
    return parseFloat(cleaned.replace(/\./g, "").replace(",", "."));
  } else {
    // US/UK format (1,234.56)
    return parseFloat(cleaned.replace(/,/g, ""));
  }
};

// Extract currency from amount string
export const extractCurrency = (amountStr: string): string => {
  console.log("Extracting currency from:", amountStr);
  
  // Check for currency symbols first
  if (amountStr.includes("$")) return "USD";
  if (amountStr.includes("€")) return "EUR";
  if (amountStr.includes("£")) return "GBP";
  if (amountStr.includes("¥")) {
    // Could be JPY or CNY, default to JPY
    return "JPY";
  }
  
  // Check for currency codes
  for (const currency of currencies) {
    if (amountStr.toUpperCase().includes(currency.code)) {
      return currency.code;
    }
  }
  
  // Default to USD if no currency is detected
  return "USD";
};
