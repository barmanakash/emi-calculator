import {
  calculateEmi,
  validateAmount,
  validateRate,
  validateTenure,
} from "./emi";

describe("calculateEmi", () => {
  test("matches the standard EMI formula", () => {
    const { emi, totalPayment, totalInterest } = calculateEmi(100000, 12, 12);
    expect(emi).toBeCloseTo(8884.88, 2);
    expect(totalPayment).toBeCloseTo(106618.5, 0);
    expect(totalInterest).toBeCloseTo(6618.5, 0);
  });

  test("handles a 0% interest rate without dividing by zero", () => {
    const { emi, totalInterest } = calculateEmi(12000, 0, 12);
    expect(emi).toBe(1000);
    expect(totalInterest).toBe(0);
  });
});

describe("validation", () => {
  test("amount", () => {
    expect(validateAmount("").error).toMatch(/required/i);
    expect(validateAmount("abc").error).toMatch(/valid/i);
    expect(validateAmount("-5").error).toMatch(/valid/i);
    expect(validateAmount("999").error).toMatch(/at least/i);
    expect(validateAmount("100000001").error).toMatch(/exceed/i);
    expect(validateAmount("5,00,000")).toEqual({ value: 500000, error: "" });
  });

  test("rate", () => {
    expect(validateRate("").error).toMatch(/required/i);
    expect(validateRate("51").error).toMatch(/between/i);
    expect(validateRate("0").value).toBe(0);
    expect(validateRate("8.5").value).toBe(8.5);
  });

  test("tenure", () => {
    expect(validateTenure("", "years").error).toMatch(/required/i);
    expect(validateTenure("31", "years").error).toMatch(/between/i);
    expect(validateTenure("361", "months").error).toMatch(/between/i);
    expect(validateTenure("2.5", "months").error).toMatch(/whole/i);
    expect(validateTenure("2.5", "years").value).toBe(30);
    expect(validateTenure("5", "years").value).toBe(60);
  });
});
