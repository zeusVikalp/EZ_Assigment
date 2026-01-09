import React, { useState } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import { KanbanCard as KanbanCardType, ColumnType } from '../../types';
import './KanbanBoard.css';

interface KanbanCardProps {
  card: KanbanCardType;
  index: number;
  columnId: ColumnType;
  onDelete: (cardId: string) => void;
  onEdit: (cardId: string, newTitle: string) => void;
  moveCard: (dragIndex: number, hoverIndex: number, sourceCol: ColumnType, targetCol: ColumnType) => void;
}

const CARD_TYPE = 'KANBAN_CARD';

interface DragItem {
  type: string;
  id: string;
  index: number;
  columnId: ColumnType;
}

const KanbanCard: React.FC<KanbanCardProps> = ({
  card,
  index,
  columnId,
  onDelete,
  onEdit,
  moveCard
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(card.title);

  // Drag setup
  const [{ isDragging }, drag] = useDrag({
    type: CARD_TYPE,
    item: { type: CARD_TYPE, id: card.id, index, columnId },
    collect: (monitor) => ({
      isDragging: monitor.isDragging()
    })
  });

  // Drop setup
  const [{ isOver }, drop] = useDrop({
    accept: CARD_TYPE,
    hover(item: DragItem, monitor) {
      if (!monitor.isOver({ shallow: true })) return;

      const dragIndex = item.index;
      const hoverIndex = index;
      const sourceCol = item.columnId;
      const targetCol = columnId;

      // Don't replace items with themselves
      if (dragIndex === hoverIndex && sourceCol === targetCol) {
        return;
      }

      moveCard(dragIndex, hoverIndex, sourceCol, targetCol);

      // Update the item's index after moving
      item.index = hoverIndex;
      item.columnId = targetCol;
    },
    collect: (monitor) => ({
      isOver: monitor.isOver({ shallow: true })
    })
  });

  // Handle inline editing
  const handleDoubleClick = () => {
    setIsEditing(true);
    setEditValue(card.title);
  };

  const handleEditSubmit = () => {
    if (editValue.trim() && editValue !== card.title) {
      onEdit(card.id, editValue.trim());
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleEditSubmit();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setEditValue(card.title);
    }
  };

  return (
    <div
      ref={(node) => drag(drop(node))}
      className={`kanban-card ${isDragging ? 'dragging' : ''} ${isOver ? 'hover' : ''}`}
    >
      {isEditing ? (
        <input
          type="text"
          className="card-edit-input"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={handleEditSubmit}
          onKeyDown={handleKeyDown}
          autoFocus
        />
      ) : (
        <span className="card-title" onDoubleClick={handleDoubleClick}>
          {card.title}
        </span>
      )}
      <button
        className="card-delete-btn"
        onClick={() => onDelete(card.id)}
        title="Delete card"
      >
        ×
      </button>
    </div>
  );
};

export default KanbanCard;
