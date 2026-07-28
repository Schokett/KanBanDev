import type { Board } from "../types/board.type";
import supabase from "./db";
import type { Task } from "@/components/TaskCard";

export async function getBoards(): Promise<Board[]> {
  const { data: boards, error } = await supabase.from("boards").select("*, tasks(*)");
  if (error) throw error;
  return boards;
}

export async function createBoard(board: { id: string; name: string; columns: number }) {
  const { data, error } = await supabase.from("boards").insert(board).select().single();
  if (error) throw error;
  return { ...data, tasks: [] };
}

export async function deleteBoard(id: string) {
  const { error } = await supabase.from("boards").delete().eq("id", id);
  if (error) throw error;
}

export async function updateBoardName(id: string, name: string) {
  const { error } = await supabase.from("boards").update({ name }).eq("id", id);
  if (error) throw error;
}

export async function createTask(boardId: string, task: Task) {
  const { error } = await supabase
    .from("tasks")
    .insert({ ...task, boardId, deadline: task.deadline?.toISOString() ?? null });
  if (error) throw error;
}

export async function updateTask(task: Task) {
  const { error } = await supabase
    .from("tasks")
    .update({ ...task, deadline: task.deadline?.toISOString() ?? null })
    .eq("id", task.id);
  if (error) throw error;
}

export async function deleteTask(id: string) {
  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) throw error;
}

// export function getBoardsFromLocalStorage(): Board[] {
//   const boardsStringified = localStorage.getItem(LOCAL_STORAGE_BOARDS_KEY);
//   if (!boardsStringified) return [];
//   return JSON.parse(boardsStringified);
// }

// export function saveBoards(boards: Board[]): void {
//   localStorage.setItem(LOCAL_STORAGE_BOARDS_KEY, JSON.stringify(boards));
// }
