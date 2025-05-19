
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { Currency, formatCurrency } from '@/lib/currency';
import { generatePDF } from '@/lib/pdf';
import { toast } from "sonner";

interface ResultDisplayProps {
  originalAmount: number;
  originalCurrency: Currency;
  convertedAmount: number;
  targetCurrency: Currency;
  conversionRate: number;
  receiptImage?: string | null;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({
  originalAmount,
  originalCurrency,
  convertedAmount,
  targetCurrency,
  conversionRate,
  receiptImage
}) => {
  const handleDownload = async () => {
    try {
      toast.promise(
        generatePDF({
          originalAmount,
          originalCurrency,
          convertedAmount,
          targetCurrency,
          conversionRate,
          date: new Date()
        }, receiptImage),
        {
          loading: 'Generating PDF...',
          success: (pdfBlob) => {
            // Create download link
            const url = URL.createObjectURL(pdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `receipt-conversion-${Date.now()}.pdf`;
            document.body.appendChild(a);
            a.click();
            
            // Cleanup
            setTimeout(() => {
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
            }, 100);
            
            return 'PDF downloaded successfully';
          },
          error: 'Failed to generate PDF',
        }
      );
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Failed to generate PDF');
    }
  };

  return (
    <Card className="bg-white shadow-md">
      <CardContent className="p-5">
        <div className="text-lg font-semibold mb-4 text-center text-gray-800">
          Conversion Result
        </div>
        
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-center">
            <div className="p-4 rounded-md bg-gray-50 border">
              <div className="text-sm text-gray-500 mb-1">Original Amount</div>
              <div className="text-2xl font-mono font-semibold">
                {formatCurrency(originalAmount, originalCurrency.code)}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {originalCurrency.name}
              </div>
            </div>
            
            <div className="p-4 rounded-md bg-primary/10 border border-primary/20">
              <div className="text-sm text-gray-500 mb-1">Converted Amount</div>
              <div className="text-2xl font-mono font-semibold text-primary">
                {formatCurrency(convertedAmount, targetCurrency.code)}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {targetCurrency.name}
              </div>
            </div>
          </div>
          
          <div className="text-center text-sm text-gray-600">
            <p>Exchange Rate: 1 {originalCurrency.code} = {conversionRate.toFixed(4)} {targetCurrency.code}</p>
            <p className="text-xs text-gray-400 mt-1">
              Rates updated: {new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}
            </p>
          </div>
          
          <div className="flex justify-center mt-4">
            <Button 
              onClick={handleDownload}
              className="w-full md:w-auto"
              variant="default"
            >
              <Download className="h-4 w-4 mr-2" />
              Export as PDF
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ResultDisplay;
