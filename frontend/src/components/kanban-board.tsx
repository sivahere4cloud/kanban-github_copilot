"use client";

import { useState } from "react";
import {
  closestCorners,
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Plus, Trash2 } from "lucide-react";
import {
  addCard,
  deleteCard,
  initialColumns,
  moveCard,
  renameColumn,
  type Card,
  type Column,
} from "@/lib/board";

function CardItem({
  card,
  columnId,
  onDelete,
}: {
  card: Card;
  columnId: string;
  onDelete: (columnId: string, cardId: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
  });

  return (
    <article
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`kanban-card ${isDragging ? "is-dragging" : ""}`}
      data-testid={`card-${card.id}`}
    >
      <button
        className="card-grip"
        type="button"
        aria-label={`Drag ${card.title}`}
        {...attributes}
        {...listeners}
      >
        <GripVertical size={16} />
      </button>
      <button
        className="card-delete"
        type="button"
        aria-label={`Delete ${card.title}`}
        onClick={() => onDelete(columnId, card.id)}
      >
        <Trash2 size={15} />
      </button>
      <h3>{card.title}</h3>
      <p>{card.details}</p>
    </article>
  );
}

function BoardColumn({
  column,
  onRename,
  onAdd,
  onDelete,
}: {
  column: Column;
  onRename: (columnId: string, title: string) => void;
  onAdd: (columnId: string, title: string, details: string) => void;
  onDelete: (columnId: string, cardId: string) => void;
}) {
  const [isRenaming, setIsRenaming] = useState(false);
  const [title, setTitle] = useState(column.title);
  const [isAdding, setIsAdding] = useState(false);
  const [cardTitle, setCardTitle] = useState("");
  const [cardDetails, setCardDetails] = useState("");
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  function submitRename() {
    onRename(column.id, title);
    setIsRenaming(false);
  }

  function submitCard() {
    if (!cardTitle.trim()) return;
    onAdd(column.id, cardTitle.trim(), cardDetails.trim());
    setCardTitle("");
    setCardDetails("");
    setIsAdding(false);
  }

  return (
    <section
      ref={setNodeRef}
      className={`kanban-column ${isOver ? "is-over" : ""}`}
      data-testid={`column-${column.id}`}
    >
      <header className="column-header">
        {isRenaming ? (
          <input
            className="column-title-input"
            value={title}
            autoFocus
            aria-label={`Rename ${column.title}`}
            onChange={(event) => setTitle(event.target.value)}
            onBlur={submitRename}
            onKeyDown={(event) => {
              if (event.key === "Enter") submitRename();
              if (event.key === "Escape") {
                setTitle(column.title);
                setIsRenaming(false);
              }
            }}
          />
        ) : (
          <button
            type="button"
            className="column-title"
            onClick={() => setIsRenaming(true)}
            title="Rename column"
          >
            {column.title}
          </button>
        )}
        <span className="card-count">{column.cards.length}</span>
      </header>

      <SortableContext items={column.cards.map((card) => card.id)} strategy={verticalListSortingStrategy}>
        <div className="card-list">
          {column.cards.map((card) => (
            <CardItem key={card.id} card={card} columnId={column.id} onDelete={onDelete} />
          ))}
        </div>
      </SortableContext>

      {isAdding ? (
        <div className="add-card-form">
          <input
            value={cardTitle}
            onChange={(event) => setCardTitle(event.target.value)}
            placeholder="Card title"
            aria-label="Card title"
            autoFocus
          />
          <textarea
            value={cardDetails}
            onChange={(event) => setCardDetails(event.target.value)}
            placeholder="Details"
            aria-label="Card details"
          />
          <div className="form-actions">
            <button type="button" className="cancel-button" onClick={() => setIsAdding(false)}>
              Cancel
            </button>
            <button type="button" className="submit-button" onClick={submitCard}>
              Add card
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="add-card-button" onClick={() => setIsAdding(true)}>
          <Plus size={16} />
          Add card
        </button>
      )}
    </section>
  );
}

export default function KanbanBoard() {
  const [columns, setColumns] = useState<Column[]>(initialColumns);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;

    const cardId = String(active.id);
    const overId = String(over.id);
    const targetColumn = columns.find(
      (column) => column.id === overId || column.cards.some((card) => card.id === overId),
    );
    if (!targetColumn) return;

    const targetCardIndex = targetColumn.cards.findIndex((card) => card.id === overId);
    setColumns((current) =>
      moveCard(
        current,
        cardId,
        targetColumn.id,
        targetCardIndex >= 0 ? targetCardIndex : undefined,
      ),
    );
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Northstar</p>
          <h1>Product Launch</h1>
        </div>
        <div className="team-mark" aria-label="Project team">
          <span>AM</span>
          <span>JL</span>
          <span>SK</span>
        </div>
      </header>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragEnd={handleDragEnd}
      >
        <div className="board" aria-label="Kanban board">
          {columns.map((column) => (
            <BoardColumn
              key={column.id}
              column={column}
              onRename={(columnId, title) =>
                setColumns((current) => renameColumn(current, columnId, title))
              }
              onAdd={(columnId, title, details) =>
                setColumns((current) =>
                  addCard(current, columnId, {
                    id: `card-${crypto.randomUUID()}`,
                    title,
                    details: details || "No details",
                  }),
                )
              }
              onDelete={(columnId, cardId) =>
                setColumns((current) => deleteCard(current, columnId, cardId))
              }
            />
          ))}
        </div>
      </DndContext>
    </main>
  );
}
