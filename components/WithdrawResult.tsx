"use client";
import { useWithdrawStore } from "../store/withdrawStore";

export default function WithdrawResult() {
  const { lastWithdrawal, state, error } = useWithdrawStore();

  if (state === "idle") return null;
  if (state === "loading") return <p>Loading...</p>;
  if (state === "error") return <p>{error}</p>;

  return (
    <div className="border p-4 mt-4">
      <h2>Withdrawal Created</h2>
      <p>ID: {lastWithdrawal.id}</p>
      <p>Status: {lastWithdrawal.status}</p>
      <p>Amount: {lastWithdrawal.targetAmount}</p>
      <p>Destination: {lastWithdrawal.recipientAddress}</p>
    </div>
  );
}
