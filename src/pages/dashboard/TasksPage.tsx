import { useState, useEffect } from "react";
import { useTasks, useMeetings, useGoals } from "@/hooks/useTasks";
import type { Task, Meeting, Goal } from "@/hooks/useTasks";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { TodayView } from "@/components/tasks/TodayView";
import { CalendarView } from "@/components/tasks/CalendarView";
import { TodoListView } from "@/components/tasks/TodoListView";
import { GoalsView } from "@/components/tasks/GoalsView";
import { MeetingsView } from "@/components/tasks/MeetingsView";
import { CreateTaskDialog } from "@/components/tasks/CreateTaskDialog";
import { CreateMeetingDialog } from "@/components/tasks/CreateMeetingDialog";
import { CreateGoalDialog } from "@/components/tasks/CreateGoalDialog";
import { CalendarDays, ListTodo, Target, Users, LayoutGrid } from "lucide-react";

const TasksPage = () => {
  const { tasks, createTask, updateTask, deleteTask } = useTasks();
  const { meetings, createMeeting, updateMeeting, deleteMeeting } = useMeetings();
  const { goals, createGoal, updateGoal, deleteGoal } = useGoals();

  const [activeTab, setActiveTab] = useState("today");
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [meetingDialogOpen, setMeetingDialogOpen] = useState(false);
  const [goalDialogOpen, setGoalDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [initialTaskDate, setInitialTaskDate] = useState<string | undefined>();
  const hasGoalAccess = true;

  // Auto-mark overdue
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    tasks.forEach(t => {
      if (t.due_date && t.due_date < today && t.status !== "completed" && t.status !== "overdue" && t.status !== "cancelled") {
        updateTask(t.id, { status: "overdue" });
      }
    });
  }, [tasks]);

  const handleToggleTask = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "completed" ? "not_started" : "completed";
    await updateTask(id, { status: newStatus });
  };

  const handleAddTask = (date?: string) => {
    setEditingTask(null);
    setInitialTaskDate(date);
    setTaskDialogOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setInitialTaskDate(undefined);
    setTaskDialogOpen(true);
  };

  const handleTaskSubmit = async (data: Partial<Task>) => {
    if (editingTask) {
      return updateTask(editingTask.id, data);
    }
    return createTask(data);
  };

  const handleAddMeeting = () => {
    setEditingMeeting(null);
    setMeetingDialogOpen(true);
  };

  const handleMeetingSubmit = async (data: Partial<Meeting>) => {
    if (editingMeeting) {
      return updateMeeting(editingMeeting.id, data);
    }
    return createMeeting(data);
  };

  const handleAddGoal = () => {
    setEditingGoal(null);
    setGoalDialogOpen(true);
  };

  const handleGoalSubmit = async (data: Partial<Goal>) => {
    if (editingGoal) {
      return updateGoal(editingGoal.id, data);
    }
    return createGoal(data);
  };

  const tabItems = [
    { value: "today", label: "Today", icon: LayoutGrid },
    { value: "calendar", label: "Calendar", icon: CalendarDays },
    { value: "todo", label: "To-Do List", icon: ListTodo },
    { value: "goals", label: "Goals", icon: Target, premium: true },
    { value: "meetings", label: "Meetings", icon: Users },
  ];

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Tasks</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage your tasks, meetings, and goals.</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-secondary/50 h-10 p-1 mb-6 w-full sm:w-auto overflow-x-auto">
          {tabItems.map(tab => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="gap-1.5 text-xs data-[state=active]:bg-background"
            >
              <tab.icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{tab.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="today">
          <TodayView
            tasks={tasks}
            onToggle={handleToggleTask}
            onDelete={deleteTask}
            onEdit={handleEditTask}
            onAdd={() => handleAddTask()}
          />
        </TabsContent>

        <TabsContent value="calendar">
          <CalendarView
            tasks={tasks}
            meetings={meetings}
            onAddTask={handleAddTask}
            onEditTask={handleEditTask}
            onToggleTask={handleToggleTask}
            onRescheduleTask={async (id, newDate) => {
              await updateTask(id, { due_date: newDate, date: newDate });
            }}
          />
        </TabsContent>

        <TabsContent value="todo">
          <TodoListView
            tasks={tasks}
            onToggle={handleToggleTask}
            onDelete={deleteTask}
            onEdit={handleEditTask}
            onAdd={() => handleAddTask()}
          />
        </TabsContent>

        <TabsContent value="goals">
          {hasGoalAccess && (
            <GoalsView
              goals={goals}
              tasks={tasks}
              onAdd={handleAddGoal}
              onEdit={g => { setEditingGoal(g); setGoalDialogOpen(true); }}
              onDelete={deleteGoal}
            />
          )}
        </TabsContent>

        <TabsContent value="meetings">
          <MeetingsView
            meetings={meetings}
            onAdd={handleAddMeeting}
            onEdit={m => { setEditingMeeting(m); setMeetingDialogOpen(true); }}
            onDelete={deleteMeeting}
          />
        </TabsContent>
      </Tabs>

      <CreateTaskDialog
        open={taskDialogOpen}
        onOpenChange={setTaskDialogOpen}
        onSubmit={handleTaskSubmit}
        goals={goals}
        initialDate={initialTaskDate}
        editTask={editingTask}
      />

      <CreateMeetingDialog
        open={meetingDialogOpen}
        onOpenChange={setMeetingDialogOpen}
        onSubmit={handleMeetingSubmit}
        editMeeting={editingMeeting}
      />

      <CreateGoalDialog
        open={goalDialogOpen}
        onOpenChange={setGoalDialogOpen}
        onSubmit={handleGoalSubmit}
        editGoal={editingGoal}
      />

    </div>
  );
};

export default TasksPage;
