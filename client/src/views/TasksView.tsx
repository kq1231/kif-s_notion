import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { useState } from 'react';
import { TaskItem } from '../components/TaskItem';
import { TaskDetailModal } from '../components/TaskDetailModal';
import { AddRow } from '../components/AddRow';
import type { Task, StatusFilter } from '../types';

interface TasksViewProps {
  tasks: Task[];
  selectedProjectId: string | null;
  projectName: string;
  statusFilter: StatusFilter;
  onSetStatusFilter: (f: StatusFilter) => void;
  onToggle: (task: Task) => void;
  onSaveEdit: (task: Task, newText: string) => void;
  onSaveDescription: (task: Task, description: string | null) => void;
  onDelete: (id: string) => void;
  onAdd: (text: string) => void;
  onReorder: (reordered: Task[]) => void;
}

export function TasksView({
  tasks,
  selectedProjectId,
  statusFilter,
  onToggle,
  onSaveEdit,
  onSaveDescription,
  onDelete,
  onAdd,
  onReorder,
}: TasksViewProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const [detailTask, setDetailTask] = useState<Task | null>(null);

  function handleDragEnd(event: DragEndEvent, groupTasks: Task[]) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = groupTasks.findIndex((t) => t.id === active.id);
      const newIndex = groupTasks.findIndex((t) => t.id === over.id);
      onReorder(arrayMove(groupTasks, oldIndex, newIndex));
    }
  }

  // When statusFilter is 'all', separate pending and done tasks
  const pendingTasks = statusFilter === 'all' ? tasks.filter((t) => !t.done) : tasks;
  const doneTasks = statusFilter === 'all' ? tasks.filter((t) => t.done) : [];

  return (
    <>
      {tasks.length === 0 && (
        <div className="empty">
          {statusFilter !== 'all' ? 'No tasks match this filter.' : 'No tasks yet. Add one below!'}
        </div>
      )}

      {/* Pending Tasks */}
      {pendingTasks.length > 0 && (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={(e) => handleDragEnd(e, pendingTasks)}>
          <SortableContext items={pendingTasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
            {pendingTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                showProject={!selectedProjectId}
                onToggle={() => onToggle(task)}
                onSaveEdit={(newText) => onSaveEdit(task, newText)}
                onDelete={() => onDelete(task.id)}
                onOpenDetail={() => setDetailTask(task)}
              />
            ))}
          </SortableContext>
        </DndContext>
      )}

      {/* Done Tasks - only show when statusFilter is 'all' */}
      {statusFilter === 'all' && doneTasks.length > 0 && (
        <>
          <div className="tasks-divider">Completed</div>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={(e) => handleDragEnd(e, doneTasks)}>
            <SortableContext items={doneTasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
              {doneTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  showProject={!selectedProjectId}
                  onToggle={() => onToggle(task)}
                  onSaveEdit={(newText) => onSaveEdit(task, newText)}
                  onDelete={() => onDelete(task.id)}
                  onOpenDetail={() => setDetailTask(task)}
                />
              ))}
            </SortableContext>
          </DndContext>
        </>
      )}

      {selectedProjectId && (
        <AddRow placeholder="Add a task..." onAdd={onAdd} />
      )}

      {detailTask && (
        <TaskDetailModal
          task={detailTask}
          onClose={() => setDetailTask(null)}
          onToggle={() => { onToggle(detailTask); setDetailTask(null); }}
          onSaveEdit={(newText) => { onSaveEdit(detailTask, newText); setDetailTask(null); }}
          onSaveDescription={(desc) => onSaveDescription(detailTask, desc)}
        />
      )}
    </>
  );
}