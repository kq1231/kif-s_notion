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
import { TaskItem } from '../components/TaskItem';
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
  onDelete,
  onAdd,
  onReorder,
}: TasksViewProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = tasks.findIndex((t) => t.id === active.id);
      const newIndex = tasks.findIndex((t) => t.id === over.id);
      onReorder(arrayMove(tasks, oldIndex, newIndex));
    }
  }

  return (
    <>
      <div className="section-header">
        <div className="section-title">{selectedProjectId ? tasks[0]?.project_name ?? 'Project' : 'All Tasks'}</div>
        <span className="section-count">{tasks.length}</span>
      </div>

      {tasks.length === 0 && (
        <div className="empty">
          {statusFilter !== 'all' ? 'No tasks match this filter.' : 'No tasks yet. Add one below!'}
        </div>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              showProject={!selectedProjectId}
              onToggle={() => onToggle(task)}
              onSaveEdit={(newText) => onSaveEdit(task, newText)}
              onDelete={() => onDelete(task.id)}
            />
          ))}
        </SortableContext>
      </DndContext>

      {selectedProjectId && (
        <AddRow placeholder="Add a task..." onAdd={onAdd} />
      )}
    </>
  );
}
