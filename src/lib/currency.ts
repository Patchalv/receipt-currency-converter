
// Define currency interfaces
export interface Currency {
  code: string;
  name: string;
  symbol: string;
}

export interface ExchangeRate {
  [key: string]: number;
}

// List of common currencies
export const currencies: Currency[] = [
  { code: "USD", name: "US Dollar", symbol: "$" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "GBP", name: "British Pound", symbol: "£" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥" },
  { code: "CAD", name: "Canadian Dollar", symbol: "C$" },
  { code: "AUD", name: "Australian Dollar", symbol: "A$" },
  { code: "CHF", name: "Swiss Franc", symbol: "CHF" },
  { code: "CNY", name: "Chinese Yuan", symbol: "¥" },
  { code: "INR", name: "Indian Rupee", symbol: "₹" },
  { code: "MXN", name: "Mexican Peso", symbol: "Mex$" },
];

// For demo purposes, we'll use a free API to get exchange rates
export const fetchExchangeRates = async (baseCurrency: string = "USD"): Promise<ExchangeRate> => {
  try {
    const response = await fetch(`https://open.er-api.com/v6/latest/${baseCurrency}`);
    const data = await response.json();
    
    if (data && data.rates) {
      return data.rates;
    } else {
      throw new Error("Invalid response format");
    }
  } catch (error) {
    console.error("Error fetching exchange rates:", error);
    // Fallback to mock data in case the API is down
    return getMockExchangeRates(baseCurrency);
  }
};

// Mock exchange rates for testing
const getMockExchangeRates = (baseCurrency: string): ExchangeRate => {
  const mockRates: ExchangeRate = {
    "USD": 1,
    "EUR": 0.92,
    "GBP": 0.79,
    "JPY": 149.56,
    "CAD": 1.35,
    "AUD": 1.52,
    "CHF": 0.89,
    "CNY": 7.23,
    "INR": 83.17,
    "MXN": 16.73,
  };
  
  if (baseCurrency === "USD") {
    return mockRates;
  }
  
  // Recalculate rates based on the provided base currency
  const baseRate = mockRates[baseCurrency] || 1;
  const normalized: ExchangeRate = {};
  
  Object.keys(mockRates).forEach(currency => {
    normalized[currency] = mockRates[currency] / baseRate;
  });
  
  return normalized;
};

export const convertCurrency = (
  amount: number, 
  fromCurrency: string, 
  toCurrency: string, 
  rates: ExchangeRate
): number => {
  if (fromCurrency === toCurrency) return amount;
  
  // If we're converting from a non-base currency, we need to convert to the base first
  const baseRate = rates[fromCurrency] || 1;
  const targetRate = rates[toCurrency] || 1;
  
  // Convert from source to target currency
  return amount * (targetRate / baseRate);
};

export const formatCurrency = (amount: number, currency: string): string => {
  const currencyObj = currencies.find(c => c.code === currency);
  const symbol = currencyObj?.symbol || '';
  
  // Format the number with the appropriate decimal places
  const formatter = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  
  return `${symbol}${formatter.format(amount)}`;
};
