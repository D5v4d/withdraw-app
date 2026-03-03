"use client";

import { useState } from "react";
import { useWithdrawStore } from "../store/withdrawStore";

interface WithdrawResponse {
  id: string;
  status: string;
  targetAmount: string;
  recipientAddress: string;
}

export default function WithdrawForm() {
  const { state, setState, setLastWithdrawal, setError } = useWithdrawStore();
  const [amount, setAmount] = useState("");
  const [destination, setDestination] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false); // защита от двойного submit

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!destination || !amount || parseFloat(amount) <= 0 || !confirmed) {
      setError("Пожалуйста, заполните все поля и подтвердите заявку.");
      setState("error");
      return;
    }

    if (submitting) return; // двойной submit блокируем
    setSubmitting(true);
    setState("loading");
    setError(null);

    const idempotencyKey = Math.random().toString(36).substring(2, 10);

    const payload = {
      clientWithdrawalId: idempotencyKey,
      targetAmount: amount,
      recipientAddress: destination,
    };

    const submitWithRetry = async (attempt = 0): Promise<void> => {
      try {
        const res = await fetch("/api/withdraw", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (res.status === 409) {
          setError("Заявка с таким ключом уже существует.");
          setState("error");
          return;
        }

        if (!res.ok) throw new Error("Network error");

        const data: WithdrawResponse = await res.json();
        setLastWithdrawal(data);
        setState("success");
      } catch (err: any) {
        if (attempt < 1) {
          await submitWithRetry(attempt + 1);
        } else {
          setError(err.message || "Ошибка сети");
          setState("error");
        }
      } finally {
        setSubmitting(false);
      }
    };

    await submitWithRetry();
  };

  const isSubmitDisabled = state === "loading" || !amount || !destination || !confirmed;

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Amount
        <input type="number" min={0.01} step={0.01} value={amount} onChange={(e) => setAmount(e.target.value)} />
      </label>

      <label>
        Destination
        <input type="text" value={destination} onChange={(e) => setDestination(e.target.value)} />
      </label>

      <label>
        <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
        Confirm
      </label>

      <button type="submit" disabled={isSubmitDisabled}>
        {state === "loading" ? "Submitting..." : "Withdraw"}
      </button>
    </form>
  );
}
