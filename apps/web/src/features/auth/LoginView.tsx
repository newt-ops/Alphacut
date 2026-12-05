"use client";

import type { UserPublic } from "@alphacut/types";
import { AlphaCutMonogram, Card, Input, SketchButton, toast } from "@alphacut/ui";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ApiClientError, apiRequest } from "@/lib/api";
import { AUTH_USER_QUERY_KEY } from "@/lib/auth";
import { publicEnv } from "@/lib/env";

export function LoginView() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest<{ user: UserPublic }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      queryClient.setQueryData(AUTH_USER_QUERY_KEY, res.user);
      toast.success("Signed in", `Welcome back, ${res.user.name}.`);
      router.push(res.user.role === "super_admin" ? "/admin" : "/portal");
    } catch (err) {
      toast.error(
        "Sign in failed",
        err instanceof ApiClientError ? err.message : "Check your email and password.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card variant="bento" padding="lg" className="w-full">
      <div className="flex items-center gap-3">
        <AlphaCutMonogram size="md" />
        <div>
          <h1 className="font-doodle text-[24px] leading-none">Sign In</h1>
          <p className="mt-1 text-[13px] text-[var(--ac-ink-muted)]">
            Access your AlphaCut Client Portal or Admin ERP
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <Input
          label="Email Address"
          name="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@domain.com"
        />
        <Input
          label="Password"
          name="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
        />
        <SketchButton type="submit" variant="alpha-bronze" disabled={submitting} className="w-full">
          {submitting ? "Signing In..." : "Sign In"}
        </SketchButton>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-[1px] flex-1 bg-[var(--ac-border-subtle)]" />
        <span className="font-mono-spec text-[11px] font-bold text-[var(--ac-ink-muted)]">OR</span>
        <div className="h-[1px] flex-1 bg-[var(--ac-border-subtle)]" />
      </div>

      <a
        href={`${publicEnv.apiUrl}/api/auth/google`}
        className="inline-flex h-11 w-full items-center justify-center rounded-[14px] border-2 border-[var(--ac-border)] bg-[var(--ac-surface-muted)] text-[14px] font-bold text-[var(--ac-ink)] transition-colors hover:bg-[var(--ac-accent)] hover:text-[var(--ac-accent-contrast)]"
      >
        Continue with Google
      </a>

      <div className="mt-6 flex items-center justify-between border-t border-dashed border-[var(--ac-border-subtle)] pt-4 text-[13px]">
        <Link href="/register" className="font-bold text-[var(--ac-accent)] hover:underline">
          Create an account
        </Link>
        <Link href="/" className="text-[var(--ac-ink-muted)] hover:text-[var(--ac-ink)]">
          Back home
        </Link>
      </div>
    </Card>
  );
}
