import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { client, orpc } from "../lib/api";

export type NoteImage = {
  id: number;
  subjectId: number | null;
  noteId: number | null;
  objectKey: string;
  caption: string | null;
  createdAt: Date;
  url: string;
};

const imagesKey = orpc.noteImages.list.queryOptions().queryKey;

export function useNoteImages() {
  return useQuery(orpc.noteImages.list.queryOptions({ staleTime: 60_000 }));
}

/** Presign, PUT the picture straight to storage, then record it. */
export function useUploadNoteImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      file: File;
      subjectId: number | null;
      noteId?: number | null;
    }) => {
      const { url, key } = await client.noteImages.presign({
        filename: vars.file.name,
        contentType: vars.file.type,
      });
      const res = await fetch(url, {
        method: "PUT",
        body: vars.file,
        headers: { "Content-Type": vars.file.type },
      });
      if (!res.ok) throw new Error("Upload failed");
      return client.noteImages.save({
        key,
        subjectId: vars.subjectId,
        noteId: vars.noteId ?? null,
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: imagesKey }),
  });
}

export function useDeleteNoteImage() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.noteImages.remove.mutationOptions({
      onMutate: async ({ id }) => {
        await queryClient.cancelQueries({ queryKey: imagesKey });
        const prev = queryClient.getQueryData(imagesKey);
        queryClient.setQueryData(imagesKey, (old: NoteImage[] | undefined) =>
          old?.filter((i) => i.id !== id),
        );
        return { prev };
      },
      onError: (_e, _v, ctx) =>
        queryClient.setQueryData(imagesKey, (ctx as { prev: unknown })?.prev),
      onSettled: () => queryClient.invalidateQueries({ queryKey: imagesKey }),
    }),
  );
}
