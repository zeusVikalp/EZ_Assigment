import React, { useState } from 'react';
import { useDrop } from 'react-dnd';
import KanbanCard from './KanbanCard';
import { KanbanCard as KanbanCardType, ColumnType } from '../../types';
import './KanbanBoard.css';

interface KanbanColumnProps {
  id: ColumnType;
  title: string;
  cards: KanbanCardType[];
  onAddCard: (columnId: ColumnType, title: string) => void;
  onDeleteCard: (cardId: string) => void;
  onEditCard: (cardId: string, newTitle: string) => void;
  moveCard: (dragIndex: number, hoverIndex: number, sourceCol: ColumnType, targetCol: ColumnType) => void;
  onDropToEmpty: (cardId: string, sourceCol: ColumnType, targetCol: ColumnType) => void;
}

const CARD_TYPE = 'KANBAN_CARD';

interface DropItem {
  type: string;
  id: string;
  index: number;
  columnId: ColumnType;
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({
  id,
  title,
  cards,
  onAddCard,
  onDeleteCard,
  onEditCard,
  moveCard,
  onDropToEmpty
}) => {
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');

  // Get column color based on type
  const getColumnColor = () => {
    switch (id) {
      case 'todo':
        return '#3498db'; // blue
      case 'inProgress':
        return '#f39c12'; // orange
      case 'done':
        return '#27ae60'; // green
      default:
        return '#95a5a6';
    }
  };

  // Drop zone for empty columns or bottom of list
  const [{ isOver }, drop] = useDrop({
    accept: CARD_TYPE,
    drop: (item: DropItem) => {
      if (cards.length === 0 && item.columnId !== id) {
        onDropToEmpty(item.id, item.columnId, id);
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver()
    })
  });

  // Handle adding new card
  const handleAddCard = () => {
    if (newCardTitle.trim()) {
      onAddCard(id, newCardTitle.trim());
      setNewCardTitle('');
      setIsAddingCard(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddCard();
    } else if (e.key === 'Escape') {
      setIsAddingCard(false);
      setNewCardTitle('');
    }
  };

  return (
    <div className="kanban-column">
      <div className="column-header" style={{ borderTopColor: getColumnColor() }}>
        <h3>
          {title}
          <span className="card-count">{cards.length}</span>
        </h3>
        <button
          className="column-add-btn"
          onClick={() => setIsAddingCard(true)}
          title="Add card"
        >
          +
        </button>
      </div>

      {isAddingCard && (
        <div className="add-card-form">
          <input
            type="text"
            placeholder="Enter card title..."
            value={newCardTitle}
            onChange={(e) => setNewCardTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
          />
          <div className="add-card-buttons">
            <button className="add-card-submit" onClick={handleAddCard}>
              Add Card
            </button>
            <button
              className="add-card-cancel"
              onClick={() => {
                setIsAddingCard(false);
                setNewCardTitle('');
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div
        ref={drop}
        className={`column-content ${isOver && cards.length === 0 ? 'drop-target' : ''}`}
      >
        {cards.map((card, index) => (
          <KanbanCard
            key={card.id}
            card={card}
            index={index}
            columnId={id}
            onDelete={onDeleteCard}
            onEdit={onEditCard}
            moveCard={moveCard}
          />
        ))}
        {cards.length === 0 && (
          <div className="empty-column-placeholder">
            Drop cards here
          </div>
        )}
      </div>
    </div>
  );
};

export default KanbanColumn;
