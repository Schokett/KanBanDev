import type { Task } from "@/components/TaskCard";
import type { Database } from "./database.types";

export type Board = Database["public"]["Tables"]["boards"]["Row"] & {
  tasks: Database["public"]["Tables"]["tasks"]["Row"][];
};

export interface BoardLocalStorage {
  id: string;
  name: string;
  columns: number;
  tasks: Task[];
}
