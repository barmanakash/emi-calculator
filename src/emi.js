// Pure helpers for EMI maths and input validation (no React here, so they are easy to test).

export const LIMITS = {
  amount: { min: 1000, max: 100000000 }, // ₹1,000 to ₹10 crore
  rate: { min: 0, max: 50 }, // % per annum
  tenureMonths: { min: 1, max: 360 }, // 1 month to 30 years
};

const NUMBER_PATTERN = /^\d+(\.\d+)?$/;

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export const formatCurrency = (value) => inr.format(value);

/**
 * EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 *   P = principal, r = monthly rate (annual % / 12 / 100), n = number of months.
 * With a 0% rate the formula divides by zero, so it falls back to P / n.
 */
export function calculateEmi(principal, annualRatePercent, months) {
  const r = annualRatePercent / 12 / 100;
  const emi =
    r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) /
        (Math.pow(1 + r, months) - 1);

  const totalPayment = emi * months;
  return { emi, totalPayment, totalInterest: totalPayment - principal };
}

// Strips commas/spaces, so "5,00,000" is accepted.
const clean = (raw) => String(raw).replace(/[,\s]/g, "");

// Each validator returns { value, error }. value is a number when valid, else null.
export function validateAmount(raw) {
  const text = clean(raw);
  if (text === "") return { value: null, error: "Loan amount is required." };
  if (!NUMBER_PATTERN.test(text))
    return { value: null, error: "Enter a valid positive number." };

  const value = Number(text);
  const { min, max } = LIMITS.amount;
  if (value < min)
    return { value: null, error: `Amount must be at least ${formatCurrency(min)}.` };
  if (value > max)
    return { value: null, error: `Amount cannot exceed ${formatCurrency(max)}.` };
  return { value, error: "" };
}

export function validateRate(raw) {
  const text = clean(raw);
  if (text === "") return { value: null, error: "Interest rate is required." };
  if (!NUMBER_PATTERN.test(text))
    return { value: null, error: "Enter a valid positive number." };

  const value = Number(text);
  const { min, max } = LIMITS.rate;
  if (value < min || value > max)
    return { value: null, error: `Rate must be between ${min}% and ${max}%.` };
  return { value, error: "" };
}

// unit is "years" or "months". Returns the tenure in whole months as value.
export function validateTenure(raw, unit) {
  const text = clean(raw);
  if (text === "") return { value: null, error: "Tenure is required." };
  if (!NUMBER_PATTERN.test(text))
    return { value: null, error: "Enter a valid positive number." };

  const months = unit === "years" ? Number(text) * 12 : Number(text);
  const { min, max } = LIMITS.tenureMonths;

  if (Math.abs(months - Math.round(months)) > 1e-9)
    return {
      value: null,
      error:
        unit === "years"
          ? "Tenure must work out to whole months (e.g. 2.5 years)."
          : "Months must be a whole number.",
    };
  if (months < min || months > max)
    return {
      value: null,
      error:
        unit === "years"
          ? `Tenure must be between ${min / 12 < 1 ? "1 month" : min / 12} and ${max / 12} years.`
          : `Tenure must be between ${min} and ${max} months.`,
    };
  return { value: Math.round(months), error: "" };
}
