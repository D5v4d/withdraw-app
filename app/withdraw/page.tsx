import WithdrawForm from "@/components/WithdrawForm";
import WithdrawResult from "@/components/WithdrawResult";

export default function WithdrawPage() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold mb-6">Withdraw</h1>
      <WithdrawForm />
      <WithdrawResult />
    </main>
  );
}