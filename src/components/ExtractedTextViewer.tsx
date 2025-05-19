
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Eye, EyeOff } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

interface ExtractedTextViewerProps {
  text: string | null;
}

const ExtractedTextViewer: React.FC<ExtractedTextViewerProps> = ({ text }) => {
  const [isVisible, setIsVisible] = useState(false);

  if (!text) return null;

  return (
    <Card className="mt-4">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm font-medium">Extracted Text (Debug)</h4>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setIsVisible(!isVisible)}
            className="h-8 px-2"
          >
            {isVisible ? (
              <>
                <EyeOff className="h-4 w-4 mr-1" />
                <span className="text-xs">Hide</span>
              </>
            ) : (
              <>
                <Eye className="h-4 w-4 mr-1" />
                <span className="text-xs">Show</span>
              </>
            )}
          </Button>
        </div>
        
        {isVisible && (
          <>
            <Separator className="my-2" />
            <pre className="whitespace-pre-wrap text-xs p-2 bg-gray-50 rounded-md max-h-40 overflow-y-auto">
              {text}
            </pre>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default ExtractedTextViewer;
