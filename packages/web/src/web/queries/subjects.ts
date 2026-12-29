import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";

export type Subject = {
  id: number;
  name: string;
  color: string;
  teacher: string | null;
  level: string | null;
  orderIndex: number;
  createdAt: Date;
};

const subjectsKey = orpc.subjects.list.queryOptions().queryKey;

export function useSubjects() {
  return useQuery(orpc.subjects.list.queryOptions({ staleTime: 30_000 }));
}

export function useCreateSubject() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.subjects.create.mutationOptions({
      onSuccess: () => queryClient.invalidateQueries({ queryKey: subjectsKey }),
    }),
  );
}

export function useUpdateSubject() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.subjects.update.mutationOptions({
      onMutate: async (vars) => {
        await queryClient.cancelQueries({ queryKey: subjectsKey });
        const prev = queryClient.getQueryData(subjectsKey);
        queryClient.setQueryData(subjectsKey, (old: Subject[] | undefined) =>
          old?.map((s) => (s.id === vars.id ? { ...s, ...vars } : s)),
        );
        return { prev };
      },
      onError: (_e, _v, ctx) => {
        if (ctx?.prev) queryClient.setQueryData(subjectsKey, ctx.prev);
      },
      onSettled: () => queryClient.invalidateQueries({ queryKey: subjectsKey }),
    }),
  );
}

export function useDeleteSubject() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.subjects.remove.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: subjectsKey });
        queryClient.invalidateQueries({
          queryKey: orpc.tasks.list.queryOptions().queryKey,
        });
        queryClient.invalidateQueries({
          queryKey: orpc.exams.list.queryOptions().queryKey,
        });
      },
    }),
  );
}
