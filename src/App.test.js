import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

const setValue = (label, value) => {
  const input = screen.getByLabelText(label);
  userEvent.clear(input);
  if (value) userEvent.type(input, value);
};

test("shows an EMI for the default values", () => {
  render(<App />);
  expect(screen.getByTestId("emi-value")).toHaveTextContent("₹");
});

test("calculates the EMI, total interest and total payment", () => {
  render(<App />);
  setValue(/loan amount/i, "100000");
  setValue(/interest rate/i, "12");
  setValue(/loan tenure/i, "12");
  userEvent.selectOptions(screen.getByLabelText(/tenure unit/i), "months");

  expect(screen.getByTestId("emi-value")).toHaveTextContent("₹8,884.88");
  expect(screen.getByTestId("interest-value")).toHaveTextContent("₹6,618.55");
  expect(screen.getByTestId("total-value")).toHaveTextContent("₹1,06,618.55");
});

test("shows a required error and hides results when a field is empty", () => {
  render(<App />);
  setValue(/loan amount/i, "");

  expect(screen.getByRole("alert")).toHaveTextContent(/required/i);
  expect(screen.getByLabelText(/loan amount/i)).toHaveAttribute("aria-invalid", "true");
  expect(screen.queryByTestId("emi-value")).not.toBeInTheDocument();
});

test("rejects non-numeric and out-of-range input", () => {
  render(<App />);

  setValue(/interest rate/i, "abc");
  expect(screen.getByRole("alert")).toHaveTextContent(/valid positive number/i);

  setValue(/interest rate/i, "75");
  expect(screen.getByRole("alert")).toHaveTextContent(/between 0% and 50%/i);

  setValue(/interest rate/i, "8.5");
  setValue(/loan amount/i, "500");
  expect(screen.getByRole("alert")).toHaveTextContent(/at least/i);
});

test("reset restores the defaults", () => {
  render(<App />);
  setValue(/loan amount/i, "");
  userEvent.click(screen.getByRole("button", { name: /reset/i }));

  expect(screen.getByLabelText(/loan amount/i)).toHaveValue("500000");
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
