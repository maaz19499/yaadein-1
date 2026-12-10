"use client";

import * as React from "react";
import { useFormContext, Controller } from "react-hook-form";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import type { CreateEventFormData } from "@/lib/schemas/createEvent.schema";
import { PlanCard } from "@/components/molecules/PlanCard";
import { plansContent } from "@/content/plans.content";
import { Button } from "@/components/atoms/Button";
import { Card, CardContent } from "@/components/atoms/Card";
import { Switch } from "@/components/ui/switch";
import {
  paymentsService,
  PaymentError,
  type CheckoutResult,
} from "@/lib/api/payments.service";

const CHECKOUT_SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

interface RazorpayCheckoutResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayCheckoutResponse) => void;
  theme?: { color: string };
  modal?: { ondismiss: () => void };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: "payment.failed", handler: (response: { error?: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayInstance;
  }
}

interface Step1ChoosePlanProps {
  eventId: string;
  selectedPlan: string;
  /** Called once the API has verified the payment and activated the event. */
  onPaymentSuccess: () => void;
  paymentCompleted: boolean;
}

function loadCheckoutScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${CHECKOUT_SCRIPT_SRC}"]`);
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", () => resolve(), { once: true });
    script.addEventListener("error", () => reject(new Error("Failed to load payment system")), { once: true });
    if (!existing) {
      script.src = CHECKOUT_SCRIPT_SRC;
      script.async = true;
      document.body.appendChild(script);
    }
  });
}

const formatRupees = (value: number) => value.toLocaleString("en-IN");

export function Step1ChoosePlan({
  eventId,
  selectedPlan,
  onPaymentSuccess,
  paymentCompleted,
}: Step1ChoosePlanProps) {
  const { control } = useFormContext<CreateEventFormData>();
  const [loading, setLoading] = React.useState(false);
  const [selectedAddOns, setSelectedAddOns] = React.useState<string[]>([]);

  const selectedPlanData = plansContent.find((p) => p.id === selectedPlan);
  const basePlanAmount = selectedPlanData?.price || 0;

  const addOnsTotal = selectedAddOns.reduce((total, code) => {
    const addOn = selectedPlanData?.addOns?.find((a) => a.code === code);
    return total + (addOn?.price || 0);
  }, 0);

  // Shown for information only. The API prices the order and Razorpay charges that amount.
  const displayAmount = basePlanAmount + addOnsTotal;

  const handlePlanSelected = (onChange: (plan: string) => void, plan: string) => {
    setSelectedAddOns([]);
    onChange(plan);
  };

  const toggleAddOn = (code: string) => {
    setSelectedAddOns((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handlePayment = async () => {
    if (!selectedPlanData) return;
    setLoading(true);

    try {
      await loadCheckoutScript();
      const Razorpay = window.Razorpay;
      if (!Razorpay) throw new Error("Failed to load payment system");

      const order = await paymentsService.createOrder({
        eventId,
        plan: selectedPlan,
        addOnIds: selectedAddOns,
      });

      const verify = async (response: RazorpayCheckoutResponse) => {
        const result: CheckoutResult = {
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        };
        try {
          const verified = await paymentsService.verify(result);
          if (verified.eventStatus !== "active") {
            throw new Error("Payment was received but the event is not active yet.");
          }
          onPaymentSuccess();
        } catch (error) {
          toast.error(
            error instanceof Error
              ? error.message
              : "We could not confirm your payment. If you were charged, contact support."
          );
        } finally {
          setLoading(false);
        }
      };

      const checkout = new Razorpay({
        key: order.keyId,
        amount: order.amountPaise,
        currency: order.currency,
        name: "Yaadein",
        description: `${selectedPlanData.name} Plan - Event Payment`,
        order_id: order.orderId,
        handler: (response) => void verify(response),
        theme: { color: "#C4622D" },
        modal: {
          ondismiss: () => {
            setLoading(false);
            toast.info("Payment cancelled");
          },
        },
      });
      checkout.on("payment.failed", (response) => {
        toast.error(response.error?.description ?? "Payment failed. Please try again.");
      });
      checkout.open();
    } catch (error) {
      setLoading(false);
      toast.error(
        error instanceof PaymentError || error instanceof Error
          ? error.message
          : "Failed to initiate payment"
      );
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-6">
        <h2 className="text-xl font-display font-semibold text-text-primary">Choose a Plan</h2>
        <p className="text-sm text-text-secondary mt-1">
          Select the storage and features that fit your event.
        </p>
      </div>

      <Controller
        name="plan"
        control={control}
        render={({ field, fieldState }) => (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {plansContent.map((plan) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  isSelected={field.value === plan.id}
                  onSelect={() => handlePlanSelected(field.onChange, plan.id)}
                />
              ))}
            </div>
            {fieldState.error && (
              <p className="text-sm text-error mt-2">{fieldState.error.message}</p>
            )}
          </>
        )}
      />

      {/* Add-ons Section */}
      {selectedPlanData?.addOns && selectedPlanData.addOns.length > 0 && (
        <Card variant="elevated" className="mt-6">
          <CardContent className="p-6">
            <h3 className="text-lg font-display font-semibold text-text-primary mb-4">
              Add-ons for {selectedPlanData.name} Plan
            </h3>
            <div className="space-y-4">
              {selectedPlanData.addOns.map((addOn) => (
                <div
                  key={addOn.code}
                  className="flex items-center justify-between p-4 bg-surface-secondary rounded-lg hover:bg-surface-tertiary transition-colors"
                >
                  <div className="flex-1">
                    <p id={`addon-${addOn.code}`} className="text-sm font-medium text-text-primary">
                      {addOn.description}
                    </p>
                    <p className="text-xs text-text-secondary mt-1">
                      Additional ₹{addOn.price}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-text-primary">
                      +₹{addOn.price}
                    </span>
                    <Switch
                      checked={selectedAddOns.includes(addOn.code)}
                      onCheckedChange={() => toggleAddOn(addOn.code)}
                      aria-labelledby={`addon-${addOn.code}`}
                      size="default"
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Payment Section */}
      <div className="mt-8 pt-6 border-t border-border">
        {paymentCompleted ? (
          <div
            role="status"
            className="flex items-center justify-center gap-2 p-4 bg-success/10 border border-success/30 rounded-lg"
          >
            <CheckCircle2 className="w-5 h-5 text-success" aria-hidden="true" />
            <p className="text-sm font-medium text-success">
              Payment completed successfully! You can now continue.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-surface-secondary rounded-lg">
                <div>
                  <p className="text-sm font-medium text-text-primary">
                    {selectedPlanData?.name} Plan
                  </p>
                  <p className="text-xs text-text-secondary mt-1">Base plan price</p>
                </div>
                <p className="text-xl font-display font-semibold text-text-primary">
                  ₹{formatRupees(basePlanAmount)}
                </p>
              </div>

              {addOnsTotal > 0 && (
                <div className="flex items-center justify-between p-4 bg-surface-secondary rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-text-primary">
                      Add-ons ({selectedAddOns.length})
                    </p>
                    <p className="text-xs text-text-secondary mt-1">
                      {selectedAddOns
                        .map((code) => selectedPlanData?.addOns?.find((a) => a.code === code)?.description)
                        .join(", ")}
                    </p>
                  </div>
                  <p className="text-xl font-display font-semibold text-text-primary">
                    +₹{formatRupees(addOnsTotal)}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between p-4 bg-brand-primary/10 border border-brand-primary/20 rounded-lg">
                <div>
                  <p className="text-sm font-bold text-text-primary">Total Amount</p>
                  <p className="text-xs text-text-secondary mt-1">Complete payment to proceed</p>
                </div>
                <p className="text-2xl font-display font-bold text-brand-primary">
                  ₹{formatRupees(displayAmount)}
                </p>
              </div>
            </div>

            <Button
              variant="primary"
              onClick={handlePayment}
              disabled={loading || !selectedPlanData}
              isLoading={loading}
              className="w-full"
            >
              {loading ? "Processing..." : `Pay ₹${formatRupees(displayAmount)}`}
            </Button>

            <p className="text-xs text-text-secondary text-center">
              Secure payment powered by Razorpay
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
