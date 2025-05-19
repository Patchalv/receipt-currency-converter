
import { Currency } from "./currency";

interface ReceiptData {
  originalAmount: number;
  originalCurrency: Currency;
  convertedAmount: number;
  targetCurrency: Currency;
  conversionRate: number;
  date: Date;
}

export const generatePDF = async (data: ReceiptData, receiptImage?: string | null): Promise<Blob> => {
  const { jsPDF } = await import('jspdf');
  // Color palette from your logo
  const COLORS = {
    blue: '#6EC1E4',    // header background
    yellow: '#FFD166',  // highlight
    green: '#06D6A0',   // highlight
    purple: '#BFA0E3',  // highlight
  };

  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Draw header background
  doc.setFillColor(COLORS.blue);
  doc.rect(0, 0, pageWidth, 40, 'F');

  // Add logo image (centered in header)
  // NOTE: jsPDF requires base64 or data URL for images. Fetch and convert logo.
  try {
    const logoUrl = '/logo.png'; // Place logo in public/ as logo.png
    const getBase64FromUrl = async (url: string) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Failed to fetch logo: ${response.statusText}`);
      const blob = await response.blob();
      return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    };
    const logoBase64 = await getBase64FromUrl(logoUrl);
    doc.addImage(logoBase64, 'PNG', pageWidth / 2 - 15, 7, 30, 30);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Error loading logo for PDF:', err);
    // Optionally, you can add a fallback or visual indicator here
  }

  // Add title with playful font color
  doc.setFontSize(18);
  doc.setTextColor(COLORS.purple);
  doc.text('RECEIPT CONVERSION', pageWidth / 2, 50, { align: 'center' });

  // Section: Date
  doc.setFontSize(12);
  doc.setTextColor(COLORS.green);
  doc.text(`Date: ${data.date.toLocaleDateString()}`, 10, 65);

  // Section: Original Amount
  doc.setTextColor(COLORS.yellow);
  doc.text(
    `Original Amount: ${data.originalCurrency.symbol}${data.originalAmount.toFixed(2)} ${data.originalCurrency.code}`,
    10,
    75
  );

  // Section: Converted Amount
  doc.setTextColor(COLORS.purple);
  doc.text(
    `Converted Amount: ${data.targetCurrency.symbol}${data.convertedAmount.toFixed(2)} ${data.targetCurrency.code}`,
    10,
    85
  );

  // Section: Exchange Rate
  doc.setTextColor(COLORS.green);
  doc.text(
    `Exchange Rate: 1 ${data.originalCurrency.code} = ${data.conversionRate.toFixed(4)} ${data.targetCurrency.code}`,
    10,
    95
  );

  // Optional: Add receipt image if provided and is a base64 string
  if (receiptImage) {
    doc.addImage(receiptImage, 'JPEG', 10, 105, 50, 50);
  }

  // Reset text color to black for any further content
  doc.setTextColor(0, 0, 0);

  const pdfBlob = doc.output('blob');
  return pdfBlob;
};
