import { useState } from "react";
import {
  calculateEmi,
  formatCurrency,
  validateAmount,
  validateRate,
  validateTenure,
} from "./emi";
import "./EmiCalculator.css";

function Field({ id, label, suffix, value, error, onChange, onBlur, hint }) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className="emi-field">
      <label htmlFor={id}>{label}</label>
      <div className={`emi-input-wrap${error ? " has-error" : ""}`}>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
        />
        {suffix}
      </div>
      {error ? (
        <p className="emi-error" id={`${id}-error`} role="alert">
          {error}
        </p>
      ) : (
        hint && (
          <p className="emi-hint" id={`${id}-hint`}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export default function EmiCalculator() {
  const [amount, setAmount] = useState("500000");
  const [rate, setRate] = useState("8.5");
  const [tenure, setTenure] = useState("5");
  const [unit, setUnit] = useState("years");
  const [touched, setTouched] = useState({});

  const touch = (name) => setTouched((t) => ({ ...t, [name]: true }));

  const amountCheck = validateAmount(amount);
  const rateCheck = validateRate(rate);
  const tenureCheck = validateTenure(tenure, unit);

  // Errors appear once a field has been edited or left, not on first load.
  const err = (name, check) => (touched[name] ? check.error : "");

  const isValid = !amountCheck.error && !rateCheck.error && !tenureCheck.error;
  const result = isValid
    ? calculateEmi(amountCheck.value, rateCheck.value, tenureCheck.value)
    : null;

  const interestShare = result
    ? Math.round((result.totalInterest / result.totalPayment) * 100)
    : 0;

  const reset = () => {
    setAmount("500000");
    setRate("8.5");
    setTenure("5");
    setUnit("years");
    setTouched({});
  };

  return (
    <section className="emi-card" aria-labelledby="emi-title">
      <h1 id="emi-title">Loan EMI Calculator</h1>
      <p className="emi-subtitle">
        Estimate your monthly instalment, total interest and total repayment.
      </p>

      <form onSubmit={(e) => e.preventDefault()} noValidate>
        <Field
          id="emi-amount"
          label="Loan amount"
          suffix={<span className="emi-unit">₹</span>}
          value={amount}
          error={err("amount", amountCheck)}
          hint="Between ₹1,000 and ₹10,00,00,000"
          onChange={(v) => {
            setAmount(v);
            touch("amount");
          }}
          onBlur={() => touch("amount")}
        />

        <Field
          id="emi-rate"
          label="Interest rate (per year)"
          suffix={<span className="emi-unit">%</span>}
          value={rate}
          error={err("rate", rateCheck)}
          hint="Annual rate, between 0% and 50%"
          onChange={(v) => {
            setRate(v);
            touch("rate");
          }}
          onBlur={() => touch("rate")}
        />

        <Field
          id="emi-tenure"
          label="Loan tenure"
          suffix={
            <select
              aria-label="Tenure unit"
              value={unit}
              onChange={(e) => {
                setUnit(e.target.value);
                touch("tenure");
              }}
            >
              <option value="years">Years</option>
              <option value="months">Months</option>
            </select>
          }
          value={tenure}
          error={err("tenure", tenureCheck)}
          hint="Up to 30 years (360 months)"
          onChange={(v) => {
            setTenure(v);
            touch("tenure");
          }}
          onBlur={() => touch("tenure")}
        />

        <button type="button" className="emi-reset" onClick={reset}>
          Reset
        </button>
      </form>

      <div className="emi-results" aria-live="polite">
        {result ? (
          <>
            <div className="emi-main">
              <span>Monthly EMI</span>
              <strong data-testid="emi-value">{formatCurrency(result.emi)}</strong>
            </div>

            <dl className="emi-breakdown">
              <div>
                <dt>Principal</dt>
                <dd>{formatCurrency(amountCheck.value)}</dd>
              </div>
              <div>
                <dt>Total interest</dt>
                <dd data-testid="interest-value">
                  {formatCurrency(result.totalInterest)}
                </dd>
              </div>
              <div>
                <dt>Total payment</dt>
                <dd data-testid="total-value">
                  {formatCurrency(result.totalPayment)}
                </dd>
              </div>
            </dl>

            <div
              className="emi-bar"
              role="img"
              aria-label={`${100 - interestShare}% principal, ${interestShare}% interest`}
            >
              <span className="emi-bar-principal" style={{ width: `${100 - interestShare}%` }} />
              <span className="emi-bar-interest" style={{ width: `${interestShare}%` }} />
            </div>
            <div className="emi-legend">
              <span><i className="dot principal" /> Principal {100 - interestShare}%</span>
              <span><i className="dot interest" /> Interest {interestShare}%</span>
            </div>
          </>
        ) : (
          <p className="emi-placeholder">
            Fix the highlighted fields to see your EMI.
          </p>
        )}
      </div>
    </section>
  );
}
