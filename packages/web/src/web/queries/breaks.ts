import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";

export type Break = {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  kind: string;
  createdAt: Date;
};

const breaksKey = orpc.breaks.list.queryOptions().queryKey;

export function useBreaks() {
  return useQuery(orpc.breaks.list.queryOptions({ staleTime: 30_000 }));
}

export function useCreateBreak() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.breaks.create.mutationOptions({
      onSuccess: () => queryClient.invalidateQueries({ queryKey: breaksKey }),
    }),
  );
}

export function useDeleteBreak() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.breaks.remove.mutationOptions({
      onSuccess: () => queryClient.invalidateQueries({ queryKey: breaksKey }),
    }),
  );
}
