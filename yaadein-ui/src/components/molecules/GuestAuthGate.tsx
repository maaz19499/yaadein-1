"use client";

import * as React from "react";
import Image from "next/image";
import { toast } from "sonner";
import type { Event } from "@/types/api/events.types";
import { eventsService } from "@/lib/api/events.service";
import { ApiError } from "@/lib/api/client";
import { saveGuestAuth } from "@/lib/storage";
import { ConsentBanner } from "@/components/molecules/ConsentBanner";
import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";

interface GuestAuthGateProps {
  event: Event;
  onAuthenticated: () => void;
}

export function GuestAuthGate({ event, onAuthenticated }: GuestAuthGateProps) {
  const [guestName, setGuestName] = React.useState("");
  const [pin, setPin] = React.useState("");
  const [faceConsent, setFaceConsent] = React.useState(false);
  const [isAuthenticating, setIsAuthenticating] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!guestName.trim()) {
      setError("Please enter your name");
      return;
    }

    if (event.hasPin && !/^\d{4}$/.test(pin)) {
      setError("Enter the 4-digit PIN shared by the host");
      return;
    }

    setIsAuthenticating(true);
    setError(null);

    try {
      const guestSessionId = crypto.randomUUID();
      const response = await eventsService.authenticateGuest(event.id, {
        guestSessionId,
        name: guestName.trim(),
        faceSearchConsent: event.enableFaceSearch && faceConsent,
        ...(event.hasPin ? { pin } : {}),
      });
      
      if (response.guest?.guestSessionId) {
        saveGuestAuth({
          eventId: event.id,
          guestName: guestName.trim(),
          guestSessionId: response.guest.guestSessionId,
          authenticatedAt: new Date().toISOString(),
        });

        toast.success(`Welcome, ${guestName}!`);
        onAuthenticated();
      } else {
        setError("Authentication failed. Please try again.");
        toast.error("Authentication failed");
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setError("That PIN is incorrect. Please check it and try again.");
      } else if (err instanceof ApiError && err.status === 429) {
        setError("Too many attempts. Please wait a few minutes and try again.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsAuthenticating(false);
    }
  };

  return (
    <main className="min-h-screen bg-surface-secondary flex flex-col relative">
      {/* Header section */}
      <div className="relative h-[35vh] min-h-[250px] w-full flex-shrink-0 bg-surface-dark overflow-hidden">
        {event.coverPhotoUrl && (
          <Image
            src={event.coverPhotoUrl}
            alt={event.name}
            fill
            className="object-cover opacity-80 mix-blend-overlay"
            priority
            unoptimized
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[rgba(26,26,46,0.9)]" />
        <div className="absolute bottom-10 left-6 right-6">
          <h1 className="font-display italic text-3xl text-white drop-shadow-lg">
            {event.name}
          </h1>
          <p className="text-sm text-white/80 mt-1.5 font-medium">
            {new Date(event.date).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })} • {event.city}
          </p>
        </div>
        <p className="absolute bottom-4 right-4 text-[10px] text-white/50 tracking-wide uppercase font-bold">
          Powered by Yaadein
        </p>
      </div>

      {/* Auth Form */}
      <div className="flex-1 bg-surface-primary rounded-t-3xl -mt-6 relative z-10 p-6 flex flex-col shadow-[-4px_0_24px_rgba(0,0,0,0.1)]">
        <div className="max-w-md mx-auto w-full flex flex-col gap-6 pt-4">
          <div className="text-center">
            <h2 className="font-display font-semibold text-2xl text-text-primary mb-2">
              Welcome to {event.name}
            </h2>
            <p className="text-sm text-text-secondary">
              {event.hasPin ? "Enter your name and the event PIN to continue" : "Please enter your name to continue"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Name Input */}
            <div className="flex flex-col gap-2">
              <label htmlFor="guestName" className="text-sm font-medium text-text-primary">
                Your Name
              </label>
              <Input
                id="guestName"
                type="text"
                placeholder="Enter your name"
                value={guestName}
                onChange={(e) => {
                  setGuestName(e.target.value);
                  setError(null);
                }}
                disabled={isAuthenticating}
                className="w-full"
                autoComplete="name"
              />
            </div>

            {event.hasPin && (
              <div className="flex flex-col gap-2">
                <label htmlFor="guestPin" className="text-sm font-medium text-text-primary">
                  Event PIN
                </label>
                <Input
                  id="guestPin"
                  type="password"
                  inputMode="numeric"
                  pattern="\d{4}"
                  maxLength={4}
                  placeholder="4-digit PIN"
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value.replace(/\D/g, ""));
                    setError(null);
                  }}
                  disabled={isAuthenticating}
                  className="w-full"
                  autoComplete="one-time-code"
                  aria-describedby={error ? "guest-auth-error" : undefined}
                  aria-invalid={error ? true : undefined}
                />
              </div>
            )}

            {event.enableFaceSearch && (
              <ConsentBanner eventName={event.name} onConsent={setFaceConsent} />
            )}
            {/* Error Message */}
            {error && (
              <div id="guest-auth-error" role="alert" className="bg-error/10 border border-error/20 rounded-lg p-3">
                <p className="text-sm text-error font-medium">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              variant="primary"
              fullWidth
              disabled={isAuthenticating || !guestName.trim() || (event.hasPin && pin.length !== 4)}
              isLoading={isAuthenticating}
              className="mt-2"
            >
              {isAuthenticating ? "Authenticating..." : "Continue to Event →"}
            </Button>
          </form>

          {/* Info Section */}
          <div className="bg-surface-secondary/50 border border-border rounded-lg p-4 mt-4">
            <h3 className="text-sm font-semibold text-text-primary mb-2">
              🔒 Privacy & Security
            </h3>
            <ul className="text-xs text-text-secondary space-y-1">
              <li>• Your photos are private to event guests only</li>
              <li>• No account or sign-up required</li>
              <li>• Original quality preserved</li>
              <li>• Access is limited to invited guests</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}

// Made with Bob
