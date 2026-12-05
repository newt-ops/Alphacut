"use client";

import type { Currency, PaymentStatus } from "@alphacut/types";
import { Badge, Button, Card, Input, Modal, PlusSignIcon, AppIcon, toast } from "@alphacut/ui";
import { useState, type FormEvent } from "react";
import { ApiClientError, apiRequest } from "@/lib/api";

export interface LedgerData {
  invoices: Array<{
    projectId: string;
    title: string;
    price: number;
    paidAmount: number;
    currency: Currency;
    paymentStatus: PaymentStatus;
    paymentMethodNote?: string;
    status: string;
  }>;
  expenses: Array<{
    id: string;
    title: string;
    amount: number;
    currency: Currency;
    category: string;
    incurredAt: string;
  }>;
}

export function AdminLedgerTab({
  ledger,
  onRefresh,
}: {
  ledger: LedgerData;
  onRefresh: () => Promise<void>;
}) {
  const [payTarget, setPayTarget] = useState<LedgerData["invoices"][number] | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("paid");
  const [paidAmount, setPaidAmount] = useState("");
  const [methodNote, setMethodNote] = useState("");
  const [closeProject, setCloseProject] = useState(true);

  const [expenseOpen, setExpenseOpen] = useState(false);
  const [expTitle, setExpTitle] = useState("");
  const [expAmount, setExpAmount] = useState("");
  const [expCategory, setExpCategory] = useState("Software / Assets");
  const [busy, setBusy] = useState(false);

  const handleSavePayment = async (e: FormEvent) => {
    e.preventDefault();
    if (!payTarget) return;
    setBusy(true);
    try {
      await apiRequest(`/api/admin/projects/${payTarget.projectId}/payment`, {
        method: "PATCH",
        body: JSON.stringify({
          paymentStatus,
          paidAmount: Number(paidAmount),
          paymentMethodNote: methodNote.trim(),
          closeProject,
        }),
      });
      toast.success(closeProject && paymentStatus === "paid" ? "Marked Paid & Closed" : "Payment updated");
      setPayTarget(null);
      await onRefresh();
    } catch (err) {
      toast.error("Update failed", err instanceof ApiClientError ? err.message : "Try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleAddExpense = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await apiRequest("/api/admin/expenses", {
        method: "POST",
        body: JSON.stringify({
          title: expTitle.trim(),
          amount: Number(expAmount),
          currency: "USD",
          category: expCategory.trim(),
          incurredAt: new Date().toISOString(),
        }),
      });
      toast.success("Expense recorded");
      setExpenseOpen(false);
      setExpTitle("");
      setExpAmount("");
      await onRefresh();
    } catch (err) {
      toast.error("Failed", err instanceof ApiClientError ? err.message : "Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h2 className="text-[20px] font-extrabold">Manual DM Payment Ledger</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {ledger.invoices.map((inv) => (
            <Card key={inv.projectId} variant="bento" className="flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-[16px] font-extrabold">{inv.title}</h3>
                  <p className="font-mono-spec mt-1 text-[12px] text-[var(--ac-ink-muted)]">
                    Paid {inv.paidAmount} / {inv.price} {inv.currency} • Stage: {inv.status}
                  </p>
                  {inv.paymentMethodNote && (
                    <p className="mt-1 text-[12px] text-[var(--ac-ink-muted)]">
                      Method: {inv.paymentMethodNote}
                    </p>
                  )}
                </div>
                <Badge tone={inv.paymentStatus === "paid" ? "leaf" : "warning"}>
                  {inv.paymentStatus}
                </Badge>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setPayTarget(inv);
                  setPaymentStatus("paid");
                  setPaidAmount(String(inv.price));
                  setMethodNote(inv.paymentMethodNote ?? "Manual DM transfer");
                  setCloseProject(true);
                }}
              >
                Update Payment / Mark Paid &amp; Closed
              </Button>
            </Card>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[20px] font-extrabold">Operational Expenses</h2>
          <Button size="sm" onClick={() => setExpenseOpen(true)}>
            <AppIcon icon={PlusSignIcon} size={15} />
            Add Expense
          </Button>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {ledger.expenses.map((exp) => (
            <Card key={exp.id} padding="sm">
              <p className="text-[14px] font-bold">{exp.title}</p>
              <p className="font-mono-spec mt-1 text-[12px] text-[var(--ac-accent)]">
                -${exp.amount} {exp.currency} • {exp.category}
              </p>
            </Card>
          ))}
        </div>
      </div>

      <Modal
        open={Boolean(payTarget)}
        onClose={() => setPayTarget(null)}
        title="Record Manual DM Payment"
      >
        <form onSubmit={handleSavePayment} className="space-y-4">
          <div className="flex flex-col gap-1">
            <label className="text-[13px] font-semibold">Payment Status</label>
            <select
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
              className="h-11 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-[14px]"
            >
              <option value="unpaid">Unpaid</option>
              <option value="partial">Partial</option>
              <option value="paid">Paid</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
          <Input
            label="Paid Amount"
            type="number"
            min={0}
            required
            value={paidAmount}
            onChange={(e) => setPaidAmount(e.target.value)}
          />
          <Input
            label="Payment Method Note (e.g., Bank, Telebirr, USDT)"
            value={methodNote}
            onChange={(e) => setMethodNote(e.target.value)}
          />
          <label className="flex items-center gap-2 text-[13px] font-semibold">
            <input
              type="checkbox"
              checked={closeProject}
              onChange={(e) => setCloseProject(e.target.checked)}
            />
            Close project as Paid &amp; Closed (also notifies client on Telegram)
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setPayTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={busy}>
              Save Settlement
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={expenseOpen} onClose={() => setExpenseOpen(false)} title="Add Agency Expense">
        <form onSubmit={handleAddExpense} className="space-y-4">
          <Input label="Title" required value={expTitle} onChange={(e) => setExpTitle(e.target.value)} />
          <Input label="Amount (USD)" type="number" required value={expAmount} onChange={(e) => setExpAmount(e.target.value)} />
          <Input label="Category" required value={expCategory} onChange={(e) => setExpCategory(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setExpenseOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={busy}>
              Add Expense
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
