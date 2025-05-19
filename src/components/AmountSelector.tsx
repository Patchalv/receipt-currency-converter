
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { PencilLine, Check } from 'lucide-react';

interface AmountSelectorProps {
  amounts: string[];
  selectedAmount: string | null;
  onSelectAmount: (amount: string) => void;
  amountContexts?: string[];
}

const AmountSelector: React.FC<AmountSelectorProps> = ({ 
  amounts, 
  selectedAmount, 
  onSelectAmount,
  amountContexts = []
}) => {
  const [isManualMode, setIsManualMode] = React.useState(false);
  const [manualAmount, setManualAmount] = React.useState("");

  if ((!amounts || amounts.length === 0) && !isManualMode) return null;

  // Extract the actual amount from the context string
  const extractAmountFromContext = (context: string): string => {
    // Look specifically for currency symbols followed by numbers
    const match = context.match(/([$€£¥]\s?\d+(?:[.,]\d+)?)/);
    return match ? match[0].trim() : context;
  };

  const handleManualSubmit = () => {
    if (manualAmount.trim()) {
      onSelectAmount(manualAmount);
      setIsManualMode(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="text-sm font-medium mb-4">
          {isManualMode ? 'Enter Amount Manually' : 
            amounts.length === 0 ? 'No Amounts Detected' :
            amounts.length === 1 ? 'Detected Amount' : 
            'Multiple Amounts Detected - Select the correct one:'}
        </div>
        
        {isManualMode ? (
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Input
                type="text"
                value={manualAmount}
                onChange={(e) => setManualAmount(e.target.value)}
                placeholder="Enter amount (e.g. $25.99)"
                className="flex-1"
              />
              <Button size="sm" onClick={handleManualSubmit} className="px-3">
                <Check className="h-4 w-4" />
              </Button>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setIsManualMode(false)}
              className="text-xs"
            >
              Cancel
            </Button>
          </div>
        ) : (
          <>
            <RadioGroup 
              value={selectedAmount || ""} 
              onValueChange={onSelectAmount}
              className="space-y-2"
            >
              {amounts.map((context, index) => {
                // Extract amount from context
                const amount = extractAmountFromContext(context);
                return (
                  <div 
                    key={index} 
                    className="flex items-center space-x-2 p-2 hover:bg-gray-50 rounded-md"
                  >
                    <RadioGroupItem value={amount} id={`amount-${index}`} />
                    <Label htmlFor={`amount-${index}`} className="cursor-pointer">
                      <div className="text-gray-800 font-mono">{amount}</div>
                      <div className="text-xs text-gray-500 mt-1">{context}</div>
                    </Label>
                  </div>
                );
              })}
            </RadioGroup>
            
            <div className="mt-3 pt-2 border-t text-xs text-center">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setIsManualMode(true)}
                className="text-xs flex items-center"
              >
                <PencilLine className="h-3 w-3 mr-1" />
                Enter amount manually
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default AmountSelector;
