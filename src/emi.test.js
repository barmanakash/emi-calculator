import {
  calculateEmi,
  validateAmount,
  validateRate,
  validateTenure,
} from "./emi";

describe("calculateEmi", () => {
  test("matches the standard EMI formula", () => {
    const { emi, totalPayment, totalInterest } = calculateEmi(100000, 12, 12);
    expect(emi).toBe(8884.88);
    expect(totalPayment).toBe(106618.56);
    expect(totalInterest).toBe(6618.56);
  });

  test("total payment is exactly the rounded EMI times the months", () => {
    const { emi, totalPayment } = calculateEmi(500000, 8.5, 60);
    expect(totalPayment).toBeCloseTo(emi * 60, 2);
  });

  test("handles a 0% interest rate without dividing by zero", () => {
    const { emi, totalPayment, totalInterest } = calculateEmi(12000, 0, 12);
    expect(emi).toBe(1000);
    expect(totalPayment).toBe(12000);
    expect(totalInterest).toBe(0);
  });

  test("never reports negative interest when P / n does not divide evenly", () => {
    const { totalInterest } = calculateEmi(10000, 0, 3);
    expect(totalInterest).toBe(0);
  });

  test("a practically-zero rate gives finite numbers instead of Infinity/NaN", () => {
    const { emi, totalPayment, totalInterest } = calculateEmi(
      100000,
      1e-20,
      12
    );
    expect(Number.isFinite(emi)).toBe(true);
    expect(Number.isFinite(totalPayment)).toBe(true);
    expect(Number.isFinite(totalInterest)).toBe(true);
    expect(emi).toBe(8333.33);
  });
});

describe("validation", () => {
  test("amount", () => {
    expect(validateAmount("").error).toMatch(/required/i);
    expect(validateAmount("abc").error).toMatch(/valid/i);
    expect(validateAmount("-5").error).toMatch(/valid/i);
    expect(validateAmount("999").error).toMatch(/at least/i);
    expect(validateAmount("100000001").error).toMatch(/exceed/i);
    expect(validateAmount("5,00,000")).toEqual({
      value: 500000,
      error: "",
      code: "",
    });
  });

  test("amount rejects malformed comma and space use", () => {
    expect(validateAmount(",5000").code).toBe("format");
    expect(validateAmount("5,,000").code).toBe("format");
    expect(validateAmount("5,.5").code).toBe("format");
    expect(validateAmount("5 000").code).toBe("format");
    // Spaces at either end and a half-typed trailing comma are fine
    expect(validateAmount(" 5,000 ").value).toBe(5000);
    expect(validateAmount("5,000,").value).toBe(5000);
  });

  test("rate", () => {
    expect(validateRate("").error).toMatch(/required/i);
    expect(validateRate("-1").code).toBe("format");
    expect(validateRate("51").error).toMatch(/between/i);
    expect(validateRate("0").value).toBe(0);
    expect(validateRate("8.5").value).toBe(8.5);
  });

  test("tenure", () => {
    expect(validateTenure("", "years").error).toMatch(/required/i);
    expect(validateTenure("31", "years").error).toMatch(/cannot exceed 30 years/i);
    expect(validateTenure("361", "months").error).toMatch(
      /cannot exceed 360 months/i
    );
    expect(validateTenure("2.5", "months").error).toMatch(/whole/i);
    expect(validateTenure("2.55", "years").error).toMatch(/whole/i);
    expect(validateTenure("0", "months").error).toMatch(/at least/i);
    expect(validateTenure("2.5", "years").value).toBe(30);
    expect(validateTenure("5", "years").value).toBe(60);
    expect(validateTenure("30", "years").value).toBe(360);
  });
});
