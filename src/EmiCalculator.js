import { useEffect, useState } from "react";
import {
  LIMITS,
  LIVE_ERROR_CODES,
  calculateEmi,
  formatCurrency,
  formatLimit,
  validateAmount,
  validateRate,
  validateTenure,
} from "./emi";
import "./EmiCalculator.css";

function Field({ id, label, suffix, value, error, onChange, onBlur, hint, placeholder }) {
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
          placeholder={placeholder}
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
  // Everything starts empty; Reset returns to this same state.
  const [amount, setAmount] = useState("");
  const [rate, setRate] = useState("");
  const [tenure, setTenure] = useState("");
  const [unit, setUnit] = useState("years");
  const [touched, setTouched] = useState({});

  const touch = (name) => setTouched((t) => ({ ...t, [name]: true }));

  const amountCheck = validateAmount(amount);
  const rateCheck = validateRate(rate);
  const tenureCheck = validateTenure(tenure, unit);

  // An error shows once the user has left the field, so half-typed values aren't
  // flagged. Errors that more typing can't fix (bad characters, too large) show at once.
  const err = (name, check) =>
    touched[name] || LIVE_ERROR_CODES.includes(check.code) ? check.error : "";

  const isValid = !amountCheck.error && !rateCheck.error && !tenureCheck.error;
  const result = isValid
    ? calculateEmi(amountCheck.value, rateCheck.value, tenureCheck.value)
    : null;

  // Screen-reader announcement, delayed until typing pauses so it isn't read out
  // on every keystroke.
  const emiText = result ? `Monthly EMI ${formatCurrency(result.emi)}` : "";
  const [announcement, setAnnouncement] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setAnnouncement(emiText), 800);
    return () => clearTimeout(timer);
  }, [emiText]);

  const interestShare = result
    ? Math.round((result.totalInterest / result.totalPayment) * 100)
    : 0;

  const hasVisibleError = Boolean(
    err("amount", amountCheck) || err("rate", rateCheck) || err("tenure", tenureCheck)
  );

  const reset = () => {
    setAmount("");
    setRate("");
    setTenure("");
    setUnit("years");
    setTouched({});
  };

  return (
    <section className="emi-card" aria-labelledby="emi-title">
      <header className="emi-header">
        <div className="emi-brand">
          <div className="emi-coin" aria-hidden="true">
            <div className="emi-coin-inner">
              <span className="emi-face front">₹</span>
              <span className="emi-face back">%</span>
            </div>
          </div>
          <div className="emi-brand-text">
            <h1 id="emi-title">
              <span className="sr-only">Loan EMI Calculator</span>
              <span aria-hidden="true">
                <span className="emi-word">Loan</span>{" "}
                <span className="emi-letters">
                  {"EMI".split("").map((ch, i) => (
                    <span key={i} className="emi-letter" style={{ animationDelay: `${i * 0.15}s` }}>
                      {ch}
                    </span>
                  ))}
                </span>{" "}
                <span className="emi-word">Calculator</span>
              </span>
            </h1>
            <span className="emi-underline" aria-hidden="true" />
            <p className="emi-subtitle">
              Plan smart, borrow smarter. See your monthly payment in seconds.
            </p>
          </div>
        </div>
        <button type="button" className="emi-reset" onClick={reset}>
          Reset
        </button>
      </header>

      <div className="emi-body">
        <form className="emi-form" onSubmit={(e) => e.preventDefault()} noValidate>
          <Field
            id="emi-amount"
            label="Loan amount"
            placeholder="e.g. 500000"
            suffix={<span className="emi-unit">₹</span>}
            value={amount}
            error={err("amount", amountCheck)}
            hint={`Between ${formatLimit(LIMITS.amount.min)} and ${formatLimit(LIMITS.amount.max)}`}
            onChange={setAmount}
            onBlur={() => touch("amount")}
          />

          <Field
            id="emi-rate"
            label="Interest rate (per year)"
            placeholder="e.g. 8.5"
            suffix={<span className="emi-unit">%</span>}
            value={rate}
            error={err("rate", rateCheck)}
            hint={`Annual rate, between ${LIMITS.rate.min}% and ${LIMITS.rate.max}%`}
            onChange={setRate}
            onBlur={() => touch("rate")}
          />

          <Field
            id="emi-tenure"
            label="Loan tenure"
            placeholder="e.g. 5"
            suffix={
              <select
                aria-label="Tenure unit"
                value={unit}
                onChange={(e) => {
                  setUnit(e.target.value);
                  // Re-check an existing value under the new unit, but don't flag an empty field
                  if (tenure !== "") touch("tenure");
                }}
              >
                <option value="years">Years</option>
                <option value="months">Months</option>
              </select>
            }
            value={tenure}
            error={err("tenure", tenureCheck)}
            hint={`Up to ${LIMITS.tenureMonths.max / 12} years (${LIMITS.tenureMonths.max} months)`}
            onChange={setTenure}
            onBlur={() => touch("tenure")}
          />
        </form>

        <div className="emi-results">
          {/* Always mounted so screen readers announce each new result, not the whole panel */}
          <p className="sr-only" role="status">
            {announcement}
          </p>
          {result ? (
            <>
              <div className="emi-main">
                <span>Monthly EMI</span>
                {/* key changes with the value, which replays the "pop" animation */}
                <strong key={result.emi.toFixed(2)} data-testid="emi-value">
                  {formatCurrency(result.emi)}
                </strong>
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
                <span
                  className="emi-bar-principal"
                  style={{ width: `${100 - interestShare}%` }}
                />
                <span
                  className="emi-bar-interest"
                  style={{ width: `${interestShare}%` }}
                />
              </div>
              <div className="emi-legend">
                <span>
                  <i className="dot principal" /> Principal {100 - interestShare}%
                </span>
                <span>
                  <i className="dot interest" /> Interest {interestShare}%
                </span>
              </div>
            </>
          ) : (
            <p className="emi-placeholder">
              {hasVisibleError
                ? "Fix the highlighted fields to see your EMI."
                : "Enter your loan details to see your EMI."}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
