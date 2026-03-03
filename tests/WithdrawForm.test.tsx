import { render, screen, fireEvent } from "@testing-library/react";
import WithdrawForm from "../components/WithdrawForm";
import WithdrawResult from "../components/WithdrawResult";

beforeEach(() => {
  global.fetch = jest.fn();
});

afterEach(() => {
  jest.resetAllMocks();
  (global as any).fetch = undefined;
});

test("happy-path submit", async () => {
  (global.fetch as jest.Mock).mockResolvedValueOnce({
    ok: true,
    json: async () => ({ id: "1", status: "pending", targetAmount: "100", recipientAddress: "0xabc" }),
  });

  render(
    <>
      <WithdrawForm />
      <WithdrawResult />
    </>
  );

  fireEvent.change(screen.getByLabelText(/amount/i), { target: { value: "100" } });
  fireEvent.change(screen.getByLabelText(/destination/i), { target: { value: "0xabc" } });
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(screen.getByRole("button", { name: /withdraw/i }));

  expect(await screen.findByText(/withdrawal created/i)).toBeInTheDocument();
  expect(screen.getByText(/id: 1/i)).toBeInTheDocument();
  expect(screen.getByText(/status: pending/i)).toBeInTheDocument();
});

test("API error 409 shows proper message", async () => {
  (global.fetch as jest.Mock).mockResolvedValueOnce({ ok: false, status: 409 });

  render(
    <>
      <WithdrawForm />
      <WithdrawResult />
    </>
  );

  fireEvent.change(screen.getByLabelText(/amount/i), { target: { value: "50" } });
  fireEvent.change(screen.getByLabelText(/destination/i), { target: { value: "0xdef" } });
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(screen.getByRole("button", { name: /withdraw/i }));

  expect(await screen.findByText(/заявка с таким ключом уже существует/i)).toBeInTheDocument();
});

test("prevents double submit", async () => {
  const mockFetch = (global.fetch as jest.Mock).mockImplementation(() =>
    new Promise((resolve) =>
      setTimeout(() => resolve({ ok: true, json: async () => ({ id: "2", status: "pending", targetAmount: "10", recipientAddress: "0xghi" }) }), 500)
    )
  );

  render(
    <>
      <WithdrawForm />
      <WithdrawResult />
    </>
  );

  fireEvent.change(screen.getByLabelText(/amount/i), { target: { value: "10" } });
  fireEvent.change(screen.getByLabelText(/destination/i), { target: { value: "0xghi" } });
  fireEvent.click(screen.getByRole("checkbox"));

  const button = screen.getByRole("button", { name: /withdraw/i });
  fireEvent.click(button);
  expect(button).toBeDisabled();
  fireEvent.click(button);
  expect(mockFetch).toHaveBeenCalledTimes(1);
});