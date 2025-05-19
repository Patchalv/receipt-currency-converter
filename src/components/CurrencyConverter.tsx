
import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { currencies, Currency, fetchExchangeRates, ExchangeRate, convertCurrency, formatCurrency } from '@/lib/currency';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowRight } from 'lucide-react';

interface CurrencyConverterProps {
  amount: number | null;
  sourceCurrency?: string;
  onConversionComplete: (result: {
    originalAmount: number;
    originalCurrency: Currency;
    convertedAmount: number;
    targetCurrency: Currency;
    conversionRate: number;
  }) => void;
}

const CurrencyConverter: React.FC<CurrencyConverterProps> = ({ 
  amount, 
  sourceCurrency = "USD",
  onConversionComplete 
}) => {
  const [selectedSourceCurrency, setSelectedSourceCurrency] = useState<string>(sourceCurrency);
  const [targetCurrency, setTargetCurrency] = useState<string>("EUR");
  const [rates, setRates] = useState<ExchangeRate | null>(null);
  const [loading, setLoading] = useState(false);
  const [convertedAmount, setConvertedAmount] = useState<number | null>(null);
  const [conversionRate, setConversionRate] = useState<number | null>(null);

  // Update selectedSourceCurrency when sourceCurrency prop changes
  useEffect(() => {
    setSelectedSourceCurrency(sourceCurrency);
  }, [sourceCurrency]);

  // Fetch exchange rates when selected source currency changes
  useEffect(() => {
    if (!selectedSourceCurrency) return;

    const getRates = async () => {
      setLoading(true);
      try {
        const fetchedRates = await fetchExchangeRates(selectedSourceCurrency);
        setRates(fetchedRates);
      } catch (error) {
        console.error('Error fetching rates:', error);
      } finally {
        setLoading(false);
      }
    };

    getRates();
  }, [selectedSourceCurrency]);

  // Calculate conversion when amount, currencies or rates change
  useEffect(() => {
    if (amount !== null && rates && selectedSourceCurrency && targetCurrency) {
      const rate = rates[targetCurrency] / (rates[selectedSourceCurrency] || 1);
      setConversionRate(rate);
      
      const result = convertCurrency(amount, selectedSourceCurrency, targetCurrency, rates);
      setConvertedAmount(result);
      
      // Notify parent component
      const sourceObj = currencies.find(c => c.code === selectedSourceCurrency) || currencies[0];
      const targetObj = currencies.find(c => c.code === targetCurrency) || currencies[1];
      
      onConversionComplete({
        originalAmount: amount,
        originalCurrency: sourceObj,
        convertedAmount: result,
        targetCurrency: targetObj,
        conversionRate: rate
      });
    }
  }, [amount, rates, selectedSourceCurrency, targetCurrency, onConversionComplete]);

  if (amount === null) return null;

  return (
    <Card>
      <CardContent className="p-4">
        <div className="text-sm font-medium mb-4">Currency Conversion</div>
        
        <div className="space-y-4">
          {/* Source Currency */}
          <div className="space-y-2">
            <Label htmlFor="sourceCurrency">From</Label>
            <Select
              value={selectedSourceCurrency}
              onValueChange={setSelectedSourceCurrency}
              disabled={loading}
            >
              <SelectTrigger id="sourceCurrency">
                <SelectValue placeholder="Select source currency" />
              </SelectTrigger>
              <SelectContent>
                {currencies.map((currency) => (
                  <SelectItem key={currency.code} value={currency.code}>
                    {currency.symbol} {currency.name} ({currency.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          {/* Amount Display */}
          <div className="bg-gray-50 p-3 rounded-md border">
            <div className="text-sm text-gray-500">Amount</div>
            <div className="text-xl font-mono font-semibold">
              {formatCurrency(amount, selectedSourceCurrency)}
            </div>
          </div>
          
          {/* Arrow */}
          <div className="flex justify-center my-2">
            <div className="bg-primary/10 rounded-full p-2">
              <ArrowRight className="h-5 w-5 text-primary" />
            </div>
          </div>
          
          {/* Target Currency */}
          <div className="space-y-2">
            <Label htmlFor="targetCurrency">To</Label>
            <Select
              value={targetCurrency}
              onValueChange={setTargetCurrency}
              disabled={loading}
            >
              <SelectTrigger id="targetCurrency">
                <SelectValue placeholder="Select target currency" />
              </SelectTrigger>
              <SelectContent>
                {currencies.map((currency) => (
                  <SelectItem key={currency.code} value={currency.code}>
                    {currency.symbol} {currency.name} ({currency.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          {/* Converted Amount */}
          <div className="bg-primary/10 p-3 rounded-md border border-primary/20">
            <div className="text-sm text-gray-500">Converted Amount</div>
            {loading ? (
              <Skeleton className="h-7 w-3/4" />
            ) : (
              <div className="text-xl font-mono font-semibold text-primary">
                {convertedAmount !== null ? formatCurrency(convertedAmount, targetCurrency) : '-'}
              </div>
            )}
          </div>
          
          {/* Exchange Rate */}
          {conversionRate !== null && (
            <div className="text-xs text-center text-gray-500 mt-2">
              Exchange Rate: 1 {selectedSourceCurrency} = {conversionRate.toFixed(4)} {targetCurrency}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default CurrencyConverter;
