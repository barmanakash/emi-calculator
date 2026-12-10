import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

const setValue = (label, value) => {
  const input = screen.getByLabelText(label);
  userEvent.clear(input);
  if (value) userEvent.type(input, value);
};

const fillAll = () => {
  setValue(/loan amount/i, "100000");
  setValue(/interest rate/i, "12");
  setValue(/loan tenure/i, "12");
  userEvent.selectOptions(screen.getByLabelText(/tenure unit/i), "months");
};

test("starts with empty fields and no result or errors", () => {
  render(<App />);

  expect(screen.getByLabelText(/loan amount/i)).toHaveValue("");
  expect(screen.getByLabelText(/interest rate/i)).toHaveValue("");
  expect(screen.getByLabelText(/loan tenure/i)).toHaveValue("");
  expect(screen.queryByTestId("emi-value")).not.toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(screen.getByText(/enter your loan details/i)).toBeInTheDocument();
});

test("calculates the EMI, total interest and total payment", () => {
  render(<App />);
  fillAll();

  expect(screen.getByTestId("emi-value")).toHaveTextContent("₹8,884.88");
  expect(screen.getByTestId("interest-value")).toHaveTextContent("₹6,618.56");
  expect(screen.getByTestId("total-value")).toHaveTextContent("₹1,06,618.56");
});

test("shows a required error after leaving an empty field", () => {
  render(<App />);
  const amount = screen.getByLabelText(/loan amount/i);
  userEvent.click(amount);
  userEvent.tab(); // leave the field

  expect(screen.getByRole("alert")).toHaveTextContent(/required/i);
  expect(amount).toHaveAttribute("aria-invalid", "true");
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
  userEvent.tab(); // "too small" errors only show once the field is left
  expect(screen.getByRole("alert")).toHaveTextContent(/at least/i);
});

test("reset clears every field, the result and any errors", () => {
  render(<App />);
  fillAll();
  expect(screen.getByTestId("emi-value")).toBeInTheDocument();

  userEvent.click(screen.getByRole("button", { name: /reset/i }));

  expect(screen.getByLabelText(/loan amount/i)).toHaveValue("");
  expect(screen.getByLabelText(/interest rate/i)).toHaveValue("");
  expect(screen.getByLabelText(/loan tenure/i)).toHaveValue("");
  expect(screen.getByLabelText(/tenure unit/i)).toHaveValue("years");
  expect(screen.queryByTestId("emi-value")).not.toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
