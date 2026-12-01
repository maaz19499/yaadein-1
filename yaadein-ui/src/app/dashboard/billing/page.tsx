import { Suspense } from "react";
import { CreditCard, Receipt } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/atoms/Badge";
import { BillingTableSkeleton } from "@/components/atoms/Skeleton";
import { ErrorBoundary } from "@/components/atoms/ErrorBoundary";
import type { PaymentRecord } from "@/lib/api/payment.service";

export const metadata = {
  title: "Billing | Yaadein",
  description: "View your billing history and transaction details.",
};

const PLAN_LABELS: Record<string, string> = {
  basic: "Basic",
  starter: "Starter",
  premium: "Premium",
  elite: "Elite",
  pro: "Pro",
};

function formatAmount(amountPaise: number) {
  // Razorpay amounts are in paise (1 INR = 100 paise)
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amountPaise / 100);
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

async function BillingTable({ userId }: { userId: string }) {
  const supabase = await createClient();

  const { data: payments, error } = await supabase
    .from("payments")
    .select(`
      id,
      payment_id,
      order_id,
      amount,
      status,
      plan,
      event_id,
      razorpay_payment_id,
      created_at,
      events ( name )
    `)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error || !payments || payments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-2xl p-12 md:p-20 text-center bg-surface-primary shadow-sm gap-6">
        <div className="h-16 w-16 rounded-full bg-brand-primary-subtle flex items-center justify-center text-brand-primary">
          <Receipt className="h-8 w-8" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-2 max-w-md">
          <h2 className="font-heading text-xl font-bold text-text-primary">
            No billing history yet
          </h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            Your transactions will appear here once you purchase a plan for an event.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {payments.map((payment) => {
        const eventName =
          (payment.events as { name?: string } | null)?.name ?? "Unnamed Event";
        const statusVariant =
          payment.status === "success"
            ? "success"
            : payment.status === "failed"
            ? "error"
            : "default";
        const planLabel =
          PLAN_LABELS[payment.plan?.toLowerCase() ?? ""] ?? payment.plan ?? "—";

        return (
          <div
            key={payment.id}
            className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl border border-border bg-surface-primary hover:bg-surface-secondary/40 transition-colors"
          >
            {/* Icon */}
            <div className="h-10 w-10 rounded-lg bg-brand-primary-subtle flex items-center justify-center text-brand-primary shrink-0">
              <CreditCard className="h-5 w-5" aria-hidden="true" />
            </div>

            {/* Event + Plan */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-text-primary truncate">
                {eventName}
              </p>
              <p className="text-xs text-text-secondary mt-0.5">
                <span className="font-medium">{planLabel} Plan</span>
                {payment.razorpay_payment_id && (
                  <span className="text-text-muted ml-2 font-mono">
                    · {payment.razorpay_payment_id}
                  </span>
                )}
              </p>
            </div>

            {/* Status + Date + Amount */}
            <div className="flex items-center gap-4 sm:gap-6 shrink-0 flex-wrap">
              <Badge variant={statusVariant as "success" | "error" | "default"}>
                {payment.status}
              </Badge>

              <span className="text-xs text-text-secondary font-medium whitespace-nowrap">
                {payment.created_at ? formatDate(payment.created_at) : "—"}
              </span>

              <span className="text-sm font-bold text-text-primary tabular-nums whitespace-nowrap">
                {formatAmount(payment.amount)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default async function BillingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="p-6 md:p-8 max-w-4xl mx-auto flex flex-col gap-8">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-text-primary">
          Billing
        </h1>
        <p className="text-sm text-text-secondary mt-1">
          Your transaction history across all events
        </p>
      </div>

      {/* Table */}
      <ErrorBoundary>
        <Suspense fallback={<BillingTableSkeleton />}>
          <BillingTable userId={user!.id} />
        </Suspense>
      </ErrorBoundary>
    </main>
  );
}
