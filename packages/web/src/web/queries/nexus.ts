import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";

export type NexusMessage = {
  id: number;
  role: string;
  content: string;
  createdAt: Date;
};

/** The stored conversation, oldest first. This is what gives N.E.X.U.S. memory. */
export function useNexusHistory() {
  return useQuery(orpc.nexus.history.queryOptions({ input: {} }));
}

/**
 * Ask N.E.X.U.S. a question. The server stores both sides of the exchange, so the
 * history query is refreshed afterwards rather than kept only in page state.
 */
export function useAskNexus() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.nexus.ask.mutationOptions({
      onSuccess: () => queryClient.invalidateQueries({ queryKey: orpc.nexus.history.key() }),
    }),
  );
}

/**
 * The one-line briefing on Home. Cached server-side per day, so this query is cheap
 * and can be left with a long staleTime — no AI call on every page view.
 */
export function useNexusDaily() {
  return useQuery(
    orpc.nexus.daily.queryOptions({ input: {}, staleTime: 30 * 60_000, retry: false }),
  );
}

/** Force a new line for today, replacing the cached one. */
export function useRefreshNexusDaily() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.nexus.daily.mutationOptions({
      onSuccess: (data) => {
        queryClient.setQueryData(orpc.nexus.daily.queryOptions({ input: {} }).queryKey, data);
      },
    }),
  );
}

/** Wipe his conversation history — a fresh start, nothing remembered. */
export function useClearNexusMemory() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.nexus.clear.mutationOptions({
      onSuccess: () => queryClient.invalidateQueries({ queryKey: orpc.nexus.history.key() }),
    }),
  );
}
