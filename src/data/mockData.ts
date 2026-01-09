import { TreeNodeData, KanbanColumn } from '../types';

// Initial tree data with nested structure
export const initialTreeData: TreeNodeData[] = [
  {
    id: '1',
    name: 'Root Folder',
    isExpanded: true,
    children: [
      {
        id: '1-1',
        name: 'Documents',
        isExpanded: false,
        hasChildren: true,
        children: []
      },
      {
        id: '1-2',
        name: 'Images',
        isExpanded: false,
        children: [
          {
            id: '1-2-1',
            name: 'Vacation Photos',
            children: []
          },
          {
            id: '1-2-2',
            name: 'Work Screenshots',
            children: []
          }
        ]
      },
      {
        id: '1-3',
        name: 'Downloads',
        isExpanded: false,
        hasChildren: true,
        children: []
      }
    ]
  },
  {
    id: '2',
    name: 'Projects',
    isExpanded: false,
    children: [
      {
        id: '2-1',
        name: 'Web Development',
        children: []
      },
      {
        id: '2-2',
        name: 'Mobile Apps',
        hasChildren: true,
        children: []
      }
    ]
  }
];

// Function to simulate async loading of children (lazy loading)
export const fetchChildNodes = (parentId: string): Promise<TreeNodeData[]> => {
  return new Promise((resolve) => {
    // Simulate API delay
    setTimeout(() => {
      const mockChildren: Record<string, TreeNodeData[]> = {
        '1-1': [
          { id: '1-1-1', name: 'Reports', children: [] },
          { id: '1-1-2', name: 'Invoices', hasChildren: true, children: [] },
          { id: '1-1-3', name: 'Contracts', children: [] }
        ],
        '1-3': [
          { id: '1-3-1', name: 'Software', children: [] },
          { id: '1-3-2', name: 'Music', children: [] }
        ],
        '2-2': [
          { id: '2-2-1', name: 'iOS Apps', children: [] },
          { id: '2-2-2', name: 'Android Apps', children: [] }
        ],
        '1-1-2': [
          { id: '1-1-2-1', name: 'Q1 Invoices', children: [] },
          { id: '1-1-2-2', name: 'Q2 Invoices', children: [] }
        ]
      };
      resolve(mockChildren[parentId] || []);
    }, 800); // 800ms delay to simulate network request
  });
};

// Initial kanban board data
export const initialKanbanData: KanbanColumn[] = [
  {
    id: 'todo',
    title: 'Todo',
    cards: [
      { id: 'card-1', title: 'Create initial project plan', columnId: 'todo' },
      { id: 'card-2', title: 'Design landing page', columnId: 'todo' },
      { id: 'card-3', title: 'Review codebase structure', columnId: 'todo' }
    ]
  },
  {
    id: 'inProgress',
    title: 'In Progress',
    cards: [
      { id: 'card-4', title: 'Implement authentication', columnId: 'inProgress' },
      { id: 'card-5', title: 'Set up database schema', columnId: 'inProgress' },
      { id: 'card-6', title: 'Fix render bugs', columnId: 'inProgress' }
    ]
  },
  {
    id: 'done',
    title: 'Done',
    cards: [
      { id: 'card-7', title: 'Organize project repository', columnId: 'done' },
      { id: 'card-8', title: 'Write API documentation', columnId: 'done' }
    ]
  }
];
