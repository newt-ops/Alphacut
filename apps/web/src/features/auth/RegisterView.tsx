"use client";

import type { UserPublic } from "@alphacut/types";
import { AlphaCutMonogram, Button, Card, Input, SketchButton, toast } from "@alphacut/ui";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ApiClientError, apiRequest } from "@/lib/api";
import { AUTH_USER_QUERY_KEY } from "@/lib/auth";
import { publicEnv } from "@/lib/env";

export function RegisterView() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<"form" | "otp">("form");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [brandName, setBrandName] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          password,
          ...(brandName.trim() ? { brandName: brandName.trim() } : {}),
        }),
      });
      toast.success("Verification code sent", `Check ${email} for your 6-digit code.`);
      setStep("otp");
    } catch (err) {
      toast.error(
        "Registration failed",
        err instanceof ApiClientError ? err.message : "Please check your details.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest<{ user: UserPublic }>("/api/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({ email, code: otpCode.trim() }),
      });
      queryClient.setQueryData(AUTH_USER_QUERY_KEY, res.user);
      toast.success("Email verified", "Now connect your Telegram bot in Step 2.");
      router.push(res.user.role === "super_admin" ? "/admin" : "/link-telegram");
    } catch (err) {
      toast.error(
        "Verification failed",
        err instanceof ApiClientError ? err.message : "Invalid code.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    try {
      await apiRequest("/api/auth/resend-otp", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      toast.info("Code resent", `Sent a fresh 6-digit code to ${email}.`);
    } catch (err) {
      toast.error(
        "Could not resend code",
        err instanceof ApiClientError ? err.message : "Try again in a moment.",
      );
    }
  };

  return (
    <Card variant="bento" padding="lg" className="w-full">
      <div className="flex items-center gap-3">
        <AlphaCutMonogram size="md" />
        <div>
          <h1 className="font-doodle text-[24px] leading-none">
            {step === "form" ? "Join AlphaCut" : "Verify Email"}
          </h1>
          <p className="mt-1 text-[13px] text-[var(--ac-ink-muted)]">
            {step === "form"
              ? "Step 1 of 2 — Create your client account"
              : `Enter the 6-digit code sent to ${email}`}
          </p>
        </div>
      </div>

      {step === "form" ? (
        <>
          <form onSubmit={handleRegister} className="mt-6 space-y-4">
            <Input
              label="Full Name"
              name="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Mercer"
            />
            <Input
              label="Email Address"
              name="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@channel.com"
            />
            <Input
              label="Channel / Brand Name (Optional)"
              name="brandName"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Mercer Studios"
            />
            <Input
              label="Password"
              name="password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
            />
            <SketchButton type="submit" variant="alpha-bronze" disabled={submitting} className="w-full">
              {submitting ? "Sending Code..." : "Create Account"}
            </SketchButton>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-[1px] flex-1 bg-[var(--ac-border-subtle)]" />
            <span className="font-mono-spec text-[11px] font-bold text-[var(--ac-ink-muted)]">
              OR
            </span>
            <div className="h-[1px] flex-1 bg-[var(--ac-border-subtle)]" />
          </div>

          <a
            href={`${publicEnv.apiUrl}/api/auth/google`}
            className="inline-flex h-11 w-full items-center justify-center rounded-[14px] border-2 border-[var(--ac-border)] bg-[var(--ac-surface-muted)] text-[14px] font-bold text-[var(--ac-ink)] transition-colors hover:bg-[var(--ac-accent)] hover:text-[var(--ac-accent-contrast)]"
          >
            Continue with Google
          </a>
        </>
      ) : (
        <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
          <Input
            label="6-Digit Verification Code"
            name="otp"
            inputMode="numeric"
            maxLength={6}
            required
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
            placeholder="123456"
            className="font-mono-spec text-center text-[20px] tracking-[0.28em]"
          />
          <SketchButton type="submit" variant="alpha-bronze" disabled={submitting} className="w-full">
            {submitting ? "Verifying..." : "Verify & Continue"}
          </SketchButton>
          <div className="flex items-center justify-between text-[13px]">
            <Button type="button" variant="ghost" size="sm" onClick={() => void handleResend()}>
              Resend Code
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setStep("form")}>
              Change Email
            </Button>
          </div>
        </form>
      )}

      <div className="mt-6 flex items-center justify-between border-t border-dashed border-[var(--ac-border-subtle)] pt-4 text-[13px]">
        <Link href="/login" className="font-bold text-[var(--ac-accent)] hover:underline">
          Already registered? Sign In
        </Link>
        <Link href="/" className="text-[var(--ac-ink-muted)] hover:text-[var(--ac-ink)]">
          Back home
        </Link>
      </div>
    </Card>
  );
}
