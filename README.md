# Loan EMI Calculator

A small React app that calculates the monthly EMI (Equated Monthly Instalment) for a loan. Enter the loan amount, annual interest rate and tenure, and it shows the monthly EMI, total interest and total payment, with input validation along the way.

Bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Features

- Inputs for loan amount (₹), annual interest rate (%) and tenure (years or months)
- Fields start empty, with example placeholders
- Results update live as you type: monthly EMI, principal, total interest and total payment
- Principal vs. interest breakdown bar
- Input validation with clear, accessible error messages
- Indian currency formatting (e.g. ₹1,06,618.56)
- Reset button to clear all fields and start over
- Responsive layout

## How the EMI is calculated

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
```

- `P` = loan amount (principal)
- `r` = monthly interest rate = annual rate ÷ 12 ÷ 100
- `n` = tenure in months

If the interest rate is 0% (or so close to 0% that the formula breaks down), the formula would divide by zero, so the EMI is calculated as `P / n` instead.

Like a bank, the EMI is rounded to the paisa first. Total payment = rounded EMI × n, and total interest = total payment − principal, so the figures on screen always add up.

## Validation rules

| Field | Rule |
| --- | --- |
| Loan amount | Required, positive number, from ₹1,000 to ₹10,00,00,000 (10 crore) |
| Interest rate | Required, number from 0% to 50% |
| Tenure | Required, 1 to 360 months (30 years), and must work out to whole months (2.5 years is fine, 2.5 months is not) |

Commas in numbers (e.g. `5,00,000`) are accepted, but malformed ones (`,5000`, `5,,000`) and spaces inside a number are not. Errors show once a field has been edited or left, and results are hidden until every field is valid.

The limits live in the `LIMITS` object at the top of `src/emi.js`, so they are easy to change.

## Getting started

Prerequisites: [Node.js](https://nodejs.org/) and npm.

```bash
# install dependencies
npm install

# start the dev server at http://localhost:3000
npm start

# run the tests
npm test

# create a production build in the build/ folder
npm run build
```

## Project structure

```
src/
├── App.js              # Page layout, renders the calculator
├── App.css             # Page background and centering
├── EmiCalculator.js    # The calculator component (form, validation state, results)
├── EmiCalculator.css   # Component styles
├── emi.js              # Pure helpers: EMI maths, validation, currency formatting
├── emi.test.js         # Unit tests for the maths and validation
├── App.test.js         # UI tests (calculation, errors, reset)
└── index.js            # App entry point
```

The calculation and validation logic is kept in `emi.js`, separate from the React code, so it can be tested on its own and reused elsewhere. `EmiCalculator` is self-contained and can be dropped into another React app by copying `EmiCalculator.js`, `EmiCalculator.css` and `emi.js`.

## Tech stack

- React 19
- Create React App (`react-scripts` 5)
- Jest and React Testing Library

## Example

| Loan amount | Rate | Tenure | Monthly EMI | Total interest |
| --- | --- | --- | --- | --- |
| ₹1,00,000 | 12% | 12 months | ₹8,884.88 | ₹6,618.56 |
