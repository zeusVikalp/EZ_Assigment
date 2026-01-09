import React, { useState, useCallback } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import KanbanColumn from './KanbanColumn';
import { KanbanColumn as KanbanColumnType, KanbanCard, ColumnType } from '../../types';
import { initialKanbanData } from '../../data/mockData';
import './KanbanBoard.css';

const KanbanBoard: React.FC = () => {
  const [columns, setColumns] = useState<KanbanColumnType[]>(initialKanbanData);

  // Generate unique ID for new cards
  const generateCardId = () => {
    return `card-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  };

  // Add a new card to a column
  const handleAddCard = useCallback((columnId: ColumnType, title: string) => {
    const newCard: KanbanCard = {
      id: generateCardId(),
      title,
      columnId
    };

    setColumns((prevColumns) =>
      prevColumns.map((col) =>
        col.id === columnId
          ? { ...col, cards: [...col.cards, newCard] }
          : col
      )
    );
  }, []);

  // Delete a card
  const handleDeleteCard = useCallback((cardId: string) => {
    setColumns((prevColumns) =>
      prevColumns.map((col) => ({
        ...col,
        cards: col.cards.filter((card) => card.id !== cardId)
      }))
    );
  }, []);

  // Edit a card title
  const handleEditCard = useCallback((cardId: string, newTitle: string) => {
    setColumns((prevColumns) =>
      prevColumns.map((col) => ({
        ...col,
        cards: col.cards.map((card) =>
          card.id === cardId ? { ...card, title: newTitle } : card
        )
      }))
    );
  }, []);

  // Move card between columns or reorder within column
  const moveCard = useCallback(
    (dragIndex: number, hoverIndex: number, sourceCol: ColumnType, targetCol: ColumnType) => {
      setColumns((prevColumns) => {
        const newColumns = [...prevColumns];

        // Find source and target column indices
        const sourceColIndex = newColumns.findIndex((col) => col.id === sourceCol);
        const targetColIndex = newColumns.findIndex((col) => col.id === targetCol);

        if (sourceColIndex === -1 || targetColIndex === -1) return prevColumns;

        // Get the dragged card
        const draggedCard = newColumns[sourceColIndex].cards[dragIndex];

        if (!draggedCard) return prevColumns;

        // Remove from source
        const sourceCards = [...newColumns[sourceColIndex].cards];
        sourceCards.splice(dragIndex, 1);
        newColumns[sourceColIndex] = {
          ...newColumns[sourceColIndex],
          cards: sourceCards
        };

        // Add to target
        const targetCards = [...newColumns[targetColIndex].cards];
        const updatedCard = { ...draggedCard, columnId: targetCol };
        targetCards.splice(hoverIndex, 0, updatedCard);
        newColumns[targetColIndex] = {
          ...newColumns[targetColIndex],
          cards: targetCards
        };

        return newColumns;
      });
    },
    []
  );

  // Handle dropping card to empty column
  const handleDropToEmpty = useCallback(
    (cardId: string, sourceCol: ColumnType, targetCol: ColumnType) => {
      setColumns((prevColumns) => {
        const newColumns = [...prevColumns];

        // Find source column
        const sourceColIndex = newColumns.findIndex((col) => col.id === sourceCol);
        const targetColIndex = newColumns.findIndex((col) => col.id === targetCol);

        if (sourceColIndex === -1 || targetColIndex === -1) return prevColumns;

        // Find and remove the card from source
        const cardIndex = newColumns[sourceColIndex].cards.findIndex(
          (card) => card.id === cardId
        );
        if (cardIndex === -1) return prevColumns;

        const card = newColumns[sourceColIndex].cards[cardIndex];
        const sourceCards = [...newColumns[sourceColIndex].cards];
        sourceCards.splice(cardIndex, 1);

        // Update columns
        newColumns[sourceColIndex] = {
          ...newColumns[sourceColIndex],
          cards: sourceCards
        };

        newColumns[targetColIndex] = {
          ...newColumns[targetColIndex],
          cards: [{ ...card, columnId: targetCol }]
        };

        return newColumns;
      });
    },
    []
  );

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="kanban-board-container">
        <div className="kanban-header">
          <h2>📋 Task Board</h2>
          <p className="kanban-subtitle">Drag cards to move between columns</p>
        </div>

        <div className="kanban-columns">
          {columns.map((column) => (
            <KanbanColumn
              key={column.id}
              id={column.id}
              title={column.title}
              cards={column.cards}
              onAddCard={handleAddCard}
              onDeleteCard={handleDeleteCard}
              onEditCard={handleEditCard}
              moveCard={moveCard}
              onDropToEmpty={handleDropToEmpty}
            />
          ))}
        </div>
      </div>
    </DndProvider>
  );
};

export default KanbanBoard;
