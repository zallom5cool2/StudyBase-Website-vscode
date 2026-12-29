import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";

export type Note = {
  id: number;
  title: string | null;
  body: string;
  subjectId: number | null;
  pinned: boolean;
  archived: boolean;
  createdAt: Date;
};

const notesKey = orpc.notes.list.queryOptions().queryKey;
const archivedKey = orpc.notes.listArchived.queryOptions().queryKey;

/** Refetch both lists — a note moving between them changes each one. */
function invalidateBoth(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: notesKey });
  queryClient.invalidateQueries({ queryKey: archivedKey });
}

export function useNotes() {
  return useQuery(orpc.notes.list.queryOptions({ staleTime: 10_000 }));
}

export function useArchivedNotes() {
  return useQuery(orpc.notes.listArchived.queryOptions({ staleTime: 10_000 }));
}

export function useCreateNote() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.notes.create.mutationOptions({
      onSuccess: () => invalidateBoth(queryClient),
    }),
  );
}

export function useUpdateNote() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.notes.update.mutationOptions({
      onMutate: async (vars) => {
        await queryClient.cancelQueries({ queryKey: notesKey });
        await queryClient.cancelQueries({ queryKey: archivedKey });
        const prev = queryClient.getQueryData(notesKey);
        const prevArchived = queryClient.getQueryData(archivedKey);
        // Archiving moves the note between lists, so drop it from the list it
        // is leaving rather than patching it in place.
        if (vars.archived !== undefined) {
          const from = vars.archived ? notesKey : archivedKey;
          queryClient.setQueryData(from, (old: Note[] | undefined) =>
            old?.filter((n) => n.id !== vars.id),
          );
        } else {
          for (const key of [notesKey, archivedKey]) {
            queryClient.setQueryData(key, (old: Note[] | undefined) =>
              old?.map((n) => (n.id === vars.id ? { ...n, ...vars } : n)),
            );
          }
        }
        return { prev, prevArchived };
      },
      onError: (_e, _v, ctx) => {
        const c = ctx as { prev: unknown; prevArchived: unknown };
        queryClient.setQueryData(notesKey, c?.prev);
        queryClient.setQueryData(archivedKey, c?.prevArchived);
      },
      onSettled: () => invalidateBoth(queryClient),
    }),
  );
}

export function useDeleteNote() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.notes.remove.mutationOptions({
      onMutate: async ({ id }) => {
        await queryClient.cancelQueries({ queryKey: notesKey });
        await queryClient.cancelQueries({ queryKey: archivedKey });
        const prev = queryClient.getQueryData(notesKey);
        const prevArchived = queryClient.getQueryData(archivedKey);
        for (const key of [notesKey, archivedKey]) {
          queryClient.setQueryData(key, (old: Note[] | undefined) =>
            old?.filter((n) => n.id !== id),
          );
        }
        return { prev, prevArchived };
      },
      onError: (_e, _v, ctx) => {
        const c = ctx as { prev: unknown; prevArchived: unknown };
        queryClient.setQueryData(notesKey, c?.prev);
        queryClient.setQueryData(archivedKey, c?.prevArchived);
      },
      onSettled: () => invalidateBoth(queryClient),
    }),
  );
}
