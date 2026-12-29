import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";

export type Goal = {
  id: number;
  month: string;
  title: string;
  completed: boolean;
  createdAt: Date;
};

const goalsKey = orpc.goals.list.queryOptions().queryKey;

export function useGoals() {
  return useQuery(orpc.goals.list.queryOptions({ staleTime: 10_000 }));
}

export function useCreateGoal() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.goals.create.mutationOptions({
      onSuccess: () => queryClient.invalidateQueries({ queryKey: goalsKey }),
    }),
  );
}

export function useToggleGoal() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.goals.toggle.mutationOptions({
      onMutate: async ({ id, completed }) => {
        await queryClient.cancelQueries({ queryKey: goalsKey });
        const prev = queryClient.getQueryData(goalsKey);
        queryClient.setQueryData(goalsKey, (old: Goal[] | undefined) =>
          old?.map((g) => (g.id === id ? { ...g, completed } : g)),
        );
        return { prev };
      },
      onError: (_e, _v, ctx) =>
        queryClient.setQueryData(goalsKey, (ctx as { prev: unknown })?.prev),
      onSettled: () => queryClient.invalidateQueries({ queryKey: goalsKey }),
    }),
  );
}

export function useDeleteGoal() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.goals.remove.mutationOptions({
      onSuccess: () => queryClient.invalidateQueries({ queryKey: goalsKey }),
    }),
  );
}
