import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";

export type Exam = {
  id: number;
  title: string;
  subjectId: number | null;
  date: string;
  time: string | null;
  notes: string | null;
  createdAt: Date;
};

const examsKey = orpc.exams.list.queryOptions().queryKey;

export function useExams() {
  return useQuery(orpc.exams.list.queryOptions({ staleTime: 10_000 }));
}

export function useCreateExam() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.exams.create.mutationOptions({
      onSuccess: () => queryClient.invalidateQueries({ queryKey: examsKey }),
    }),
  );
}

export function useDeleteExam() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.exams.remove.mutationOptions({
      onSuccess: () => queryClient.invalidateQueries({ queryKey: examsKey }),
    }),
  );
}
