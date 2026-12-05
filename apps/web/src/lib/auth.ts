"use client";

import type { UserPublic } from "@alphacut/types";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";

export const AUTH_USER_QUERY_KEY = ["auth", "me"] as const;

export function useCurrentUser() {
  return useQuery({
    queryKey: AUTH_USER_QUERY_KEY,
    queryFn: async () => {
      const data = await apiRequest<{ user: UserPublic }>("/api/auth/me");
      return data.user;
    },
    retry: false,
  });
}

export function useSignOut() {
  const queryClient = useQueryClient();

  return async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
    } finally {
      queryClient.setQueryData(AUTH_USER_QUERY_KEY, null);
      await queryClient.invalidateQueries({ queryKey: AUTH_USER_QUERY_KEY });
    }
  };
}
