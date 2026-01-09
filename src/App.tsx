import { useState } from 'react';
import TreeView from './components/TreeView/TreeView';
import KanbanBoard from './components/KanbanBoard/KanbanBoard';
import './App.css';

type TabType = 'tree' | 'kanban';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('tree');

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Frontend Developer Test</h1>
        <p>React Components with TypeScript</p>
      </header>

      <nav className="tab-navigation">
        <button
          className={`tab-btn ${activeTab === 'tree' ? 'active' : ''}`}
          onClick={() => setActiveTab('tree')}
        >
          🌳 Tree View
        </button>
        <button
          className={`tab-btn ${activeTab === 'kanban' ? 'active' : ''}`}
          onClick={() => setActiveTab('kanban')}
        >
          📋 Kanban Board
        </button>
      </nav>

      <main className="main-content">
        {activeTab === 'tree' && <TreeView />}
        {activeTab === 'kanban' && <KanbanBoard />}
      </main>

      <footer className="app-footer">
        <p>Built with React + TypeScript + Vite</p>
      </footer>
    </div>
  );
}

export default App;
