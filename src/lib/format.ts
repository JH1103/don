export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatMileage(miles: number): string {
  return `${new Intl.NumberFormat("en-US").format(miles)} mi`;
}

export interface FinancingInput {
  vehiclePrice: number;
  downPayment: number;
  tradeInValue: number;
  apr: number;
  termMonths: number;
  salesTaxPercent: number;
}

export interface FinancingBreakdown {
  taxAmount: number;
  principal: number;
  monthlyPayment: number;
  totalInterest: number;
  totalCost: number;
}

export function calculateFinancing(input: FinancingInput): FinancingBreakdown {
  const {
    vehiclePrice,
    downPayment,
    tradeInValue,
    apr,
    termMonths,
    salesTaxPercent,
  } = input;

  const taxableAmount = Math.max(0, vehiclePrice - tradeInValue);
  const taxAmount = taxableAmount * (salesTaxPercent / 100);
  const principal = Math.max(
    0,
    vehiclePrice + taxAmount - downPayment - tradeInValue
  );

  if (principal === 0 || termMonths <= 0) {
    return {
      taxAmount,
      principal: 0,
      monthlyPayment: 0,
      totalInterest: 0,
      totalCost: downPayment + tradeInValue,
    };
  }

  const monthlyRate = apr / 100 / 12;
  let monthlyPayment = 0;

  if (monthlyRate === 0) {
    monthlyPayment = principal / termMonths;
  } else {
    const factor = Math.pow(1 + monthlyRate, termMonths);
    monthlyPayment = (principal * monthlyRate * factor) / (factor - 1);
  }

  const totalPayments = monthlyPayment * termMonths;
  const totalInterest = Math.max(0, totalPayments - principal);

  return {
    taxAmount,
    principal,
    monthlyPayment,
    totalInterest,
    totalCost: totalPayments + downPayment + tradeInValue,
  };
}

export function formatListingDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Recently";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatRelativeDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Recently";

  const now = Date.now();
  const diffMs = now - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 30) return `${diffDays}d ago`;
  return formatListingDate(isoString);
}
