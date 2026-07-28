import { Button } from "@/components/ui/button";
import { ArrowLeft, Check, Edit2, X } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import TasksCard from "@/components/TaskCard";
import type { Task } from "@/components/TaskCard";
// import type { Board } from "@/types/board.type";
import { createTask, deleteTask, getBoards, updateBoardName, updateTask } from "@/lib/api";
import type { BoardLocalStorage } from "@/types/board.type";

function BoardDetail() {
  const [boardName, setBoardName] = useState("Board");
  const [previousName, setPreviousName] = useState("");
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [board, setBoard] = useState<BoardLocalStorage>({
    id: "",
    name: "",
    tasks: [],
    columns: 3,
  });
  const { id } = useParams();

  useEffect(() => {
    getBoards().then((boards) => {
      const currentBoard = boards.find((board) => board.id === id);
      if (currentBoard) {
        setBoard({
          ...currentBoard,
          tasks: currentBoard.tasks.map((t) => ({
            ...t,
            deadline: t.deadline ? new Date(t.deadline) : null,
          })),
        });
        setBoardName(currentBoard.name);
      }
    });
  }, [id]);

  const confirmEditing = async () => {
    setIsEditing(false);
    await updateBoardName(board.id, boardName);
    setBoard((prev) => ({ ...prev, name: boardName }));
  };

  const startEditing = () => {
    setPreviousName(boardName);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setBoardName(previousName);
    setIsEditing(false);
  };

  const handleDrop = async (taskId: string, status: Task["status"]) => {
    const updatedTask = { ...board.tasks.find((t) => t.id === taskId)!, status };
    await updateTask(updatedTask);
    setBoard((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? updatedTask : t)),
    }));
  };

  const handleCreate = async (task: Task) => {
    await createTask(board.id, task);
    setBoard((prev) => ({ ...prev, tasks: [...prev.tasks, task] }));
  };

  const handleUpdate = async (task: Task) => {
    await updateTask(task);
    setBoard((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === task.id ? task : t)),
    }));
  };

  const handleDelete = async (taskId: string) => {
    await deleteTask(taskId);
    setBoard((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  };

  return (
    <div className="w-full max-w-300">
      <section className="">
        <div className="flex gap-2  place-items-center">
          <Link to={`/boardoverview`}>
            <Button className={"flex items-center gap-2"} variant={"ghost"} size="icon-lg">
              <ArrowLeft />
            </Button>
          </Link>
          <Input
            className={`font-bold text-2xl md:text-2xl border-none p-1 px-3 w-fit field-sizing-content ${
              isEditing
                ? "border-2 border-cyan-400 rounded-lg ring-2 ring-cyan-400/50"
                : "outline-none focus-visible:ring-0 focus-visible:border-input"
            }`}
            value={boardName}
            onChange={(e) => setBoardName(e.target.value)}
            readOnly={!isEditing}
            autoFocus={!isEditing}
            onKeyDown={(e) => {
              if (e.key === "Enter") setIsEditing(false);
            }}
          />
          {isEditing ? (
            <>
              <Button variant="ghost" size="icon-lg" onClick={confirmEditing}>
                <Check />
              </Button>
              <Button variant="ghost" size="icon-lg" onClick={cancelEditing}>
                <X />
              </Button>
            </>
          ) : (
            <Button variant="ghost" size="icon-lg" onClick={startEditing}>
              <Edit2 />
            </Button>
          )}
        </div>

        <div className="mt-5 w-full flex gap-5 flex-col md:flex-row">
          <TasksCard
            status="todo"
            title="To Do"
            tasks={board.tasks.filter((t) => t.status === "todo")}
            onDrop={handleDrop}
            onCreate={handleCreate}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
          <TasksCard
            status="inprogress"
            title="In Progress"
            tasks={board.tasks.filter((t) => t.status === "inprogress")}
            onDrop={handleDrop}
            onCreate={handleCreate}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
          <TasksCard
            status="done"
            title="Done"
            tasks={board.tasks.filter((t) => t.status === "done")}
            onDrop={handleDrop}
            onCreate={handleCreate}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        </div>
      </section>
    </div>
  );
}
export default BoardDetail;
