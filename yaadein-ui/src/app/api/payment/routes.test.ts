import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(),
}));

import { createClient } from "@/lib/supabase/server";
import { POST as createOrder } from "./create-order/route";
import { POST as verify } from "./verify/route";

const fetchMock = vi.fn();

function signedInAs(token: string | null) {
  vi.mocked(createClient).mockResolvedValue({
    auth: {
      getSession: async () => ({ data: { session: token ? { access_token: token } : null } }),
    },
  } as unknown as Awaited<ReturnType<typeof createClient>>);
}

function request(path: string, body: unknown) {
  return new NextRequest(`http://localhost:3000${path}`, {
    method: "POST",
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function upstreamReturns(body: unknown, status = 200) {
  fetchMock.mockResolvedValue(
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    })
  );
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  signedInAs("user-token");
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe("POST /api/payment/create-order", () => {
  it("forwards only eventId, plan and addOnIds to the API", async () => {
    upstreamReturns({ orderId: "o1" });

    const response = await createOrder(
      request("/api/payment/create-order", {
        eventId: "e1",
        plan: "premium",
        addOnIds: ["extra_storage", 42],
        amount: 1,
        currency: "USD",
        userId: "someone-else",
      })
    );

    expect(response.status).toBe(200);
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe("http://localhost:8000/api/v1/payments/orders");
    expect(JSON.parse(init.body)).toEqual({
      eventId: "e1",
      plan: "premium",
      addOnIds: ["extra_storage"],
    });
  });

  it("sends the signed-in user's token", async () => {
    upstreamReturns({});

    await createOrder(request("/api/payment/create-order", { eventId: "e1", plan: "basic" }));

    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer user-token");
  });

  it("rejects a body without eventId and plan, without calling the API", async () => {
    const response = await createOrder(request("/api/payment/create-order", { plan: "basic" }));

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects a body that is not JSON", async () => {
    const response = await createOrder(request("/api/payment/create-order", "not json"));

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 401 and does not call the API when signed out", async () => {
    signedInAs(null);

    const response = await createOrder(
      request("/api/payment/create-order", { eventId: "e1", plan: "basic" })
    );

    expect(response.status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("relays the API's error status and body", async () => {
    upstreamReturns({ detail: "Event already paid." }, 409);

    const response = await createOrder(
      request("/api/payment/create-order", { eventId: "e1", plan: "basic" })
    );

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ detail: "Event already paid." });
  });

  it("returns 502 when the API is unreachable", async () => {
    fetchMock.mockRejectedValue(new Error("connect ECONNREFUSED"));

    const response = await createOrder(
      request("/api/payment/create-order", { eventId: "e1", plan: "basic" })
    );

    expect(response.status).toBe(502);
  });
});

describe("POST /api/payment/verify", () => {
  const checkout = {
    razorpayOrderId: "o1",
    razorpayPaymentId: "pay1",
    razorpaySignature: "sig",
  };

  it("forwards the three Razorpay fields and nothing else", async () => {
    upstreamReturns({ eventStatus: "active" });

    const response = await verify(request("/api/payment/verify", { ...checkout, eventStatus: "active" }));

    expect(response.status).toBe(200);
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe("http://localhost:8000/api/v1/payments/verify");
    expect(JSON.parse(init.body)).toEqual(checkout);
  });

  it.each(["razorpayOrderId", "razorpayPaymentId", "razorpaySignature"])(
    "rejects a body missing %s",
    async (field) => {
      const body: Record<string, string> = { ...checkout };
      delete body[field];

      const response = await verify(request("/api/payment/verify", body));

      expect(response.status).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    }
  );
});
