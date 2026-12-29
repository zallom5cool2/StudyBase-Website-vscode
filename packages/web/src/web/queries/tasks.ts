import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";

export type Task = {
  id: number;
  title: string;
  subjectId: number | null;
  kind: string;
  dueDate: string;
  tonight: boolean;
  pinned: boolean;
  completed: boolean;
  priority: string;
  notes: string | null;
  createdAt: Date;
};

const tasksKey = orpc.tasks.list.queryOptions().queryKey;

export function useTasks() {
  return useQuery(orpc.tasks.list.queryOptions({ staleTime: 5_000 }));
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.tasks.create.mutationOptions({
      onSuccess: () => queryClient.invalidateQueries({ queryKey: tasksKey }),
    }),
  );
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.tasks.update.mutationOptions({
      onSuccess: () => queryClient.invalidateQueries({ queryKey: tasksKey }),
    }),
  );
}

/** Optimistic tick so the progress bar moves the instant it is clicked. */
export function useToggleTask() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.tasks.toggle.mutationOptions({
      onMutate: async ({ id, completed }) => {
        await queryClient.cancelQueries({ queryKey: tasksKey });
        const prev = queryClient.getQueryData(tasksKey);
        queryClient.setQueryData(tasksKey, (old: Task[] | undefined) =>
          old?.map((t) => (t.id === id ? { ...t, completed } : t)),
        );
        return { prev };
      },
      onError: (_e, _v, ctx) =>
        queryClient.setQueryData(tasksKey, (ctx as { prev: unknown })?.prev),
      onSettled: () => queryClient.invalidateQueries({ queryKey: tasksKey }),
    }),
  );
}

/**
 * Pin or unpin a task. Optimistic and re-sorted locally so the row jumps to the
 * top of the list on the same tap, without waiting for the round trip.
 */
export function usePinTask() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.tasks.pin.mutationOptions({
      onMutate: async ({ id, pinned }) => {
        await queryClient.cancelQueries({ queryKey: tasksKey });
        const prev = queryClient.getQueryData(tasksKey);
        queryClient.setQueryData(tasksKey, (old: Task[] | undefined) =>
          old
            ?.map((t) => (t.id === id ? { ...t, pinned } : t))
            .sort(
              (a, b) =>
                Number(b.pinned) - Number(a.pinned) ||
                a.dueDate.localeCompare(b.dueDate) ||
                a.id - b.id,
            ),
        );
        return { prev };
      },
      onError: (_e, _v, ctx) =>
        queryClient.setQueryData(tasksKey, (ctx as { prev: unknown })?.prev),
      onSettled: () => queryClient.invalidateQueries({ queryKey: tasksKey }),
    }),
  );
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.tasks.remove.mutationOptions({
      onMutate: async ({ id }) => {
        await queryClient.cancelQueries({ queryKey: tasksKey });
        const prev = queryClient.getQueryData(tasksKey);
        queryClient.setQueryData(tasksKey, (old: Task[] | undefined) =>
          old?.filter((t) => t.id !== id),
        );
        return { prev };
      },
      onError: (_e, _v, ctx) =>
        queryClient.setQueryData(tasksKey, (ctx as { prev: unknown })?.prev),
      onSettled: () => queryClient.invalidateQueries({ queryKey: tasksKey }),
    }),
  );
}
