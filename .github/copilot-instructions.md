# Frontend Developer Test - React Components

## Project Overview
This project contains two main React components built with TypeScript:
1. **TreeView Component** - Hierarchical tree structure with CRUD operations
2. **KanbanBoard Component** - Task management board with drag-and-drop

## Tech Stack
- React 18 with TypeScript
- Vite for build tooling
- CSS Modules for styling
- react-dnd for drag-and-drop functionality

## Project Structure
```
src/
├── components/
│   ├── TreeView/
│   │   ├── TreeView.tsx
│   │   ├── TreeNode.tsx
│   │   └── TreeView.css
│   └── KanbanBoard/
│       ├── KanbanBoard.tsx
│       ├── KanbanColumn.tsx
│       ├── KanbanCard.tsx
│       └── KanbanBoard.css
├── types/
│   └── index.ts
├── data/
│   └── mockData.ts
├── App.tsx
├── App.css
└── main.tsx
```

## Development Commands
- `npm install` - Install dependencies
- `npm run dev` - Start development server
- `npm run build` - Build for production
