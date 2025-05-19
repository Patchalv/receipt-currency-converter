
import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import FileUploader from '@/components/FileUploader';
import ReceiptPreview from '@/components/ReceiptPreview';
import AmountSelector from '@/components/AmountSelector';
import CurrencyConverter from '@/components/CurrencyConverter';
import ResultDisplay from '@/components/ResultDisplay';
import ExtractedTextViewer from '@/components/ExtractedTextViewer';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { extractTextFromImage, extractTotalAmount, parseAmount, extractCurrency } from '@/lib/ocr';
import { Currency } from '@/lib/currency';
import { toast } from 'sonner';
import { ArrowRight } from 'lucide-react';

const Index = () => {
  const [file, setFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [detectedAmounts, setDetectedAmounts] = useState<string[]>([]);
  const [selectedAmount, setSelectedAmount] = useState<string | null>(null);
  const [processingStep, setProcessingStep] = useState<number>(1);
  const [parsedAmount, setParsedAmount] = useState<number | null>(null);
  const [detectedCurrency, setDetectedCurrency] = useState<string>("USD");
  const [conversionResult, setConversionResult] = useState<{
    originalAmount: number;
    originalCurrency: Currency;
    convertedAmount: number;
    targetCurrency: Currency;
    conversionRate: number;
  } | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Handle file selection
  const handleFileSelected = async (uploadedFile: File) => {
    setFile(uploadedFile);
    setExtractedText(null);
    setDetectedAmounts([]);
    setSelectedAmount(null);
    setProcessingStep(1);
    setParsedAmount(null);
    setDetectedCurrency("USD"); // Reset to default
    setConversionResult(null);
    
    // Create preview URL for the image
    if (uploadedFile.type !== 'application/pdf') {
      const url = URL.createObjectURL(uploadedFile);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  // Process the receipt
  const handleProcessReceipt = async () => {
    if (!file) {
      toast.error('Please upload a receipt first');
      return;
    }

    setIsProcessing(true);
    toast.info('Processing receipt...');

    try {
      // Extract text from the receipt
      const text = await extractTextFromImage(file);
      setExtractedText(text);
      
      // Extract amounts with context
      const amountsWithContext = extractTotalAmount(text);
      setDetectedAmounts(amountsWithContext);
      
      if (amountsWithContext.length > 0) {
        // Extract the actual amount from the first context string
        const amountMatch = amountsWithContext[0].match(/([$€£¥]?\s?\d+(?:[.,]\d+)?)/);        
        const firstAmount = amountMatch ? amountMatch[0].trim() : "";
        
        setSelectedAmount(firstAmount);
        setParsedAmount(parseAmount(firstAmount));
        
        // Extract and set the detected currency
        const currency = extractCurrency(amountsWithContext[0]);
        console.log("Detected currency:", currency);
        setDetectedCurrency(currency);
      }
      
      setProcessingStep(2);
      toast.success('Receipt processed successfully');
    } catch (error) {
      console.error('Error processing receipt:', error);
      toast.error('Failed to process receipt');
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle amount selection
  const handleAmountSelected = (amount: string) => {
    setSelectedAmount(amount);
    setParsedAmount(parseAmount(amount));
    
    // Update detected currency when amount changes
    const currency = extractCurrency(amount);
    console.log("Updated detected currency:", currency);
    setDetectedCurrency(currency);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // Handle conversion completion
  const handleConversionComplete = (result: {
    originalAmount: number;
    originalCurrency: Currency;
    convertedAmount: number;
    targetCurrency: Currency;
    conversionRate: number;
  }) => {
    setConversionResult(result);
    setProcessingStep(3);
  };

  // Handle reset
  const handleReset = () => {
    setFile(null);
    setExtractedText(null);
    setDetectedAmounts([]);
    setSelectedAmount(null);
    setProcessingStep(1);
    setParsedAmount(null);
    setConversionResult(null);
    
    // Cleanup preview URL
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Header />
      
      <main className="flex-1 container py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            Convert Receipt Totals to Any Currency
          </h2>
          
          <div className="space-y-8">
            {/* Step 1: Upload Receipt */}
            <Card className={processingStep > 1 ? 'border-primary/30' : ''}>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <span className="bg-primary/20 text-primary w-6 h-6 rounded-full flex items-center justify-center mr-2 text-sm">
                    1
                  </span>
                  Upload Your Receipt
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <FileUploader onFileSelected={handleFileSelected} />
                  </div>
                  
                  <div>
                    <ReceiptPreview file={file} />
                    {extractedText && <ExtractedTextViewer text={extractedText} />}
                  </div>
                </div>
              </CardContent>
              
              {processingStep === 1 && (
                <CardFooter className="px-6 pb-6 pt-0 flex justify-end">
                  <Button 
                    onClick={handleProcessReceipt} 
                    disabled={!file || isProcessing}
                    className="w-full md:w-auto"
                  >
                    {isProcessing ? 'Processing...' : 'Process Receipt'}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardFooter>
              )}
            </Card>
            
            {/* Step 2: Confirm Amount */}
            {processingStep >= 2 && (
              <Card className={processingStep > 2 ? 'border-primary/30' : ''}>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <span className="bg-primary/20 text-primary w-6 h-6 rounded-full flex items-center justify-center mr-2 text-sm">
                      2
                    </span>
                    Confirm Amount & Convert
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <AmountSelector 
                      amounts={detectedAmounts}
                      selectedAmount={selectedAmount}
                      onSelectAmount={handleAmountSelected}
                    />
                    
                    <CurrencyConverter 
                      amount={parsedAmount}
                      onConversionComplete={handleConversionComplete}
                      sourceCurrency={detectedCurrency}
                    />
                  </div>
                </CardContent>
              </Card>
            )}
            
            {/* Step 3: Result */}
            {processingStep >= 3 && conversionResult && (
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <span className="bg-primary/20 text-primary w-6 h-6 rounded-full flex items-center justify-center mr-2 text-sm">
                      3
                    </span>
                    Conversion Result
                  </h3>
                  
                  <ResultDisplay 
                    originalAmount={conversionResult.originalAmount}
                    originalCurrency={conversionResult.originalCurrency}
                    convertedAmount={conversionResult.convertedAmount}
                    targetCurrency={conversionResult.targetCurrency}
                    conversionRate={conversionResult.conversionRate}
                    receiptImage={previewUrl}
                  />
                </CardContent>
                
                <CardFooter className="px-6 pb-6 pt-0 flex justify-end">
                  <Button 
                    onClick={handleReset}
                    variant="outline"
                    className="w-full md:w-auto"
                  >
                    Convert Another Receipt
                  </Button>
                </CardFooter>
              </Card>
            )}
          </div>
        </div>
      </main>
      
      <footer className="py-4 text-center text-sm text-gray-500 border-t">
        <div className="container">
          Receipt Converter - Convert receipt totals to any currency
        </div>
      </footer>
    </div>
  );
};

export default Index;
