import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PaymentError, paymentsService } from "./payments.service";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("paymentsService", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
  });

  it("posts the order request to the app's own route", async () => {
    const order = { paymentId: "p1", orderId: "o1", amountPaise: 59900, currency: "INR", keyId: "k" };
    fetchMock.mockResolvedValue(jsonResponse(order));

    const result = await paymentsService.createOrder({
      eventId: "e1",
      plan: "basic",
      addOnIds: ["extra_storage"],
    });

    expect(result).toEqual(order);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/payment/create-order");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({
      eventId: "e1",
      plan: "basic",
      addOnIds: ["extra_storage"],
    });
  });

  it("does not send an amount or currency, which the API decides", async () => {
    fetchMock.mockResolvedValue(jsonResponse({}));

    await paymentsService.createOrder({ eventId: "e1", plan: "basic", addOnIds: [] });

    const sent = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(sent).not.toHaveProperty("amount");
    expect(sent).not.toHaveProperty("currency");
  });

  it("posts the checkout result to the verify route", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ id: "p1", status: "paid", eventStatus: "active" }));
    const checkout = {
      razorpayOrderId: "o1",
      razorpayPaymentId: "pay1",
      razorpaySignature: "sig",
    };

    const result = await paymentsService.verify(checkout);

    expect(result.eventStatus).toBe("active");
    expect(fetchMock.mock.calls[0][0]).toBe("/api/payment/verify");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual(checkout);
  });

  it("throws a PaymentError carrying the API's detail and status", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ detail: "Event already paid." }, 409));

    const error = await paymentsService
      .createOrder({ eventId: "e1", plan: "basic", addOnIds: [] })
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(PaymentError);
    expect((error as PaymentError).message).toBe("Event already paid.");
    expect((error as PaymentError).status).toBe(409);
  });

  it("uses a generic message when the error body is not JSON", async () => {
    fetchMock.mockResolvedValue(new Response("Bad gateway", { status: 502 }));

    await expect(
      paymentsService.verify({ razorpayOrderId: "o", razorpayPaymentId: "p", razorpaySignature: "s" })
    ).rejects.toThrow("Payment request failed.");
  });
});
