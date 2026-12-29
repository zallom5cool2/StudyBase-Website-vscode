import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { client, orpc } from "../lib/api";

const scheduleKey = orpc.schedule.get.queryOptions().queryKey;

export function useScheduleImage() {
  return useQuery(orpc.schedule.get.queryOptions({ staleTime: 60_000 }));
}

/** Presign, PUT the file straight to storage, then save the key. */
export function useUploadScheduleImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      const { url, key } = await client.schedule.presign({
        filename: file.name,
        contentType: file.type,
      });
      const res = await fetch(url, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });
      if (!res.ok) throw new Error("Upload failed");
      await client.schedule.save({ key });
      return key;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: scheduleKey }),
  });
}

export function useClearScheduleImage() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.schedule.clear.mutationOptions({
      onSuccess: () =>
        queryClient.invalidateQueries({ queryKey: scheduleKey }),
    }),
  );
}
