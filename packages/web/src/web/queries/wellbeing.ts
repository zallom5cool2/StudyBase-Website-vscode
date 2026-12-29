import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";

export type WellbeingDay = {
  id: number;
  date: string;
  sleepHours: number;
  studyMinutes: number;
  offMinutes: number;
  note: string | null;
  createdAt: Date;
};

const wellbeingKey = orpc.wellbeing.list.queryOptions().queryKey;

export function useWellbeing() {
  return useQuery(orpc.wellbeing.list.queryOptions({ staleTime: 10_000 }));
}

export function useSaveWellbeing() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.wellbeing.save.mutationOptions({
      onSuccess: () => queryClient.invalidateQueries({ queryKey: wellbeingKey }),
    }),
  );
}

export function useDeleteWellbeing() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.wellbeing.remove.mutationOptions({
      onSuccess: () => queryClient.invalidateQueries({ queryKey: wellbeingKey }),
    }),
  );
}
