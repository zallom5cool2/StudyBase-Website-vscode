import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";

export type Reminder = {
  id: number;
  text: string;
  done: boolean;
  createdAt: Date;
};

const remindersKey = orpc.reminders.list.queryOptions().queryKey;

export function useReminders() {
  return useQuery(orpc.reminders.list.queryOptions({ staleTime: 10_000 }));
}

export function useCreateReminder() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.reminders.create.mutationOptions({
      onSuccess: () =>
        queryClient.invalidateQueries({ queryKey: remindersKey }),
    }),
  );
}

export function useUpdateReminder() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.reminders.update.mutationOptions({
      onMutate: async (vars) => {
        await queryClient.cancelQueries({ queryKey: remindersKey });
        const prev = queryClient.getQueryData(remindersKey);
        queryClient.setQueryData(remindersKey, (old: Reminder[] | undefined) =>
          old?.map((r) => (r.id === vars.id ? { ...r, ...vars } : r)),
        );
        return { prev };
      },
      onError: (_e, _v, ctx) =>
        queryClient.setQueryData(
          remindersKey,
          (ctx as { prev: unknown })?.prev,
        ),
      onSettled: () =>
        queryClient.invalidateQueries({ queryKey: remindersKey }),
    }),
  );
}

export function useDeleteReminder() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.reminders.remove.mutationOptions({
      onMutate: async ({ id }) => {
        await queryClient.cancelQueries({ queryKey: remindersKey });
        const prev = queryClient.getQueryData(remindersKey);
        queryClient.setQueryData(remindersKey, (old: Reminder[] | undefined) =>
          old?.filter((r) => r.id !== id),
        );
        return { prev };
      },
      onError: (_e, _v, ctx) =>
        queryClient.setQueryData(
          remindersKey,
          (ctx as { prev: unknown })?.prev,
        ),
      onSettled: () =>
        queryClient.invalidateQueries({ queryKey: remindersKey }),
    }),
  );
}
