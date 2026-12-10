// Pure helpers for EMI maths and input validation (no React here, so they are easy to test).

export const LIMITS = {
  amount: { min: 1000, max: 100000000 }, // ₹1,000 to ₹10 crore
  rate: { min: 0, max: 50 }, // % per annum
  tenureMonths: { min: 1, max: 360 }, // 1 month to 30 years
};

// Digits with an optional decimal part. A trailing dot ("8.") and a leading dot
// (".5") are allowed so the user is never flagged halfway through typing a decimal.
const NUMBER_PATTERN = /^(\d+(\.\d*)?|\.\d+)$/;

// Below this monthly rate, (1 + r)^n rounds to exactly 1 in floating point and the
// EMI formula would divide by zero, so such rates are treated as 0%.
const MIN_MONTHLY_RATE = 1e-9;

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const inrWhole = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export const formatCurrency = (value) => inr.format(value); // ₹8,884.88
export const formatLimit = (value) => inrWhole.format(value); // ₹1,000

// Round to whole paise.
const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

/**
 * EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 *   P = principal, r = monthly rate (annual % / 12 / 100), n = number of months.
 *
 * Like a bank, the EMI is rounded to the paisa first and the total payment is
 * that rounded EMI x n, so the numbers on screen always add up.
 * With a 0% (or practically 0%) rate the formula divides by zero, so it falls
 * back to P / n and the total payment is just the principal.
 */
export function calculateEmi(principal, annualRatePercent, months) {
  const r = annualRatePercent / 12 / 100;

  if (r < MIN_MONTHLY_RATE) {
    return {
      emi: round2(principal / months),
      totalPayment: principal,
      totalInterest: 0,
    };
  }

  const growth = Math.pow(1 + r, months);
  const emi = round2((principal * r * growth) / (growth - 1));
  const totalPayment = round2(emi * months);
  return {
    emi,
    totalPayment,
    totalInterest: Math.max(0, round2(totalPayment - principal)),
  };
}

// Accepts digits with comma grouping ("5,00,000") and ignores spaces at either end.
// Malformed input (leading comma, doubled commas, a comma next to the decimal point,
// spaces in the middle) is returned as-is so it fails the format check.
// A trailing comma is tolerated so typing "5," isn't flagged halfway through.
const clean = (raw) => {
  const text = String(raw).trim();
  if (/^,|,,|,\.|\.,|\s/.test(text)) return text;
  return text.replace(/,/g, "");
};

// Every validator returns { value, error, code }.
// value is a number when valid (otherwise null), and code says why it failed:
// "required" | "format" | "min" | "max" | "fraction" (empty string when valid).
const ok = (value) => ({ value, error: "", code: "" });
const fail = (code, error) => ({ value: null, error, code });

// Errors with these codes are shown immediately while typing, because typing more
// characters can never fix them. Everything else (e.g. "5" being below the minimum
// amount) waits until the user leaves the field.
export const LIVE_ERROR_CODES = ["format", "max"];

export function validateAmount(raw) {
  const text = clean(raw);
  if (text === "") return fail("required", "Loan amount is required.");
  if (!NUMBER_PATTERN.test(text))
    return fail("format", "Enter a valid positive number.");

  const value = Number(text);
  const { min, max } = LIMITS.amount;
  if (value > max)
    return fail("max", `Amount cannot exceed ${formatLimit(max)}.`);
  if (value < min)
    return fail("min", `Amount must be at least ${formatLimit(min)}.`);
  return ok(value);
}

export function validateRate(raw) {
  const text = clean(raw);
  if (text === "") return fail("required", "Interest rate is required.");
  // The pattern only allows non-negative numbers, so a rate below the minimum
  // (0%) is already caught here as a format error.
  if (!NUMBER_PATTERN.test(text))
    return fail("format", "Enter a valid positive number.");

  const value = Number(text);
  const { min, max } = LIMITS.rate;
  if (value > max)
    return fail("max", `Rate must be between ${min}% and ${max}%.`);
  return ok(value);
}

// unit is "years" or "months". The valid value is the tenure in whole months.
export function validateTenure(raw, unit) {
  const text = clean(raw);
  if (text === "") return fail("required", "Tenure is required.");
  if (!NUMBER_PATTERN.test(text))
    return fail("format", "Enter a valid positive number.");

  const isYears = unit === "years";
  const months = isYears ? Number(text) * 12 : Number(text);
  const { min, max } = LIMITS.tenureMonths;

  if (months > max)
    return fail(
      "max",
      isYears
        ? `Tenure cannot exceed ${max / 12} years.`
        : `Tenure cannot exceed ${max} months.`
    );
  if (Math.abs(months - Math.round(months)) > 1e-9)
    return fail(
      "fraction",
      isYears
        ? "Tenure must be whole months (2.5 years works, 2.55 doesn't)."
        : "Months must be a whole number."
    );
  if (months < min) return fail("min", `Tenure must be at least ${min} month.`);
  return ok(Math.round(months));
}
