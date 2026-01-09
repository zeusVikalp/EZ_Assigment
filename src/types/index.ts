// Tree Node interface for hierarchical structure
export interface TreeNodeData {
  id: string;
  name: string;
  children?: TreeNodeData[];
  isExpanded?: boolean;
  isLoading?: boolean;
  hasChildren?: boolean; // for lazy loading - indicates if node has children to load
}

// Kanban related types
export type ColumnType = 'todo' | 'inProgress' | 'done';

export interface KanbanCard {
  id: string;
  title: string;
  columnId: ColumnType;
}

export interface KanbanColumn {
  id: ColumnType;
  title: string;
  cards: KanbanCard[];
}

// Drag and drop types
export interface DragItem {
  type: string;
  id: string;
  index: number;
  columnId?: ColumnType;
  parentId?: string | null;
}
