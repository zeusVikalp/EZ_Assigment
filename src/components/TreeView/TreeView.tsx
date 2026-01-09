import React, { useState, useCallback } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import TreeNode from './TreeNode';
import { TreeNodeData } from '../../types';
import { initialTreeData } from '../../data/mockData';
import './TreeView.css';

const TreeView: React.FC = () => {
  const [treeData, setTreeData] = useState<TreeNodeData[]>(initialTreeData);
  const [newNodeName, setNewNodeName] = useState('');
  const [isAddingRoot, setIsAddingRoot] = useState(false);

  // Helper function to find and update a node in the tree
  const updateNodeInTree = useCallback(
    (nodes: TreeNodeData[], nodeId: string, updateFn: (node: TreeNodeData) => TreeNodeData): TreeNodeData[] => {
      return nodes.map((node) => {
        if (node.id === nodeId) {
          return updateFn(node);
        }
        if (node.children && node.children.length > 0) {
          return {
            ...node,
            children: updateNodeInTree(node.children, nodeId, updateFn)
          };
        }
        return node;
      });
    },
    []
  );

  // Toggle expand/collapse
  const handleToggle = useCallback(
    (nodeId: string) => {
      setTreeData((prevData) =>
        updateNodeInTree(prevData, nodeId, (node) => ({
          ...node,
          isExpanded: !node.isExpanded
        }))
      );
    },
    [updateNodeInTree]
  );

  // Load children (for lazy loading)
  const handleLoadChildren = useCallback(
    (nodeId: string, children: TreeNodeData[]) => {
      setTreeData((prevData) =>
        updateNodeInTree(prevData, nodeId, (node) => ({
          ...node,
          children: children,
          hasChildren: children.length > 0,
          isLoading: false,
          isExpanded: true
        }))
      );
    },
    [updateNodeInTree]
  );

  // Generate unique ID for new nodes
  const generateId = () => {
    return `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  };

  // Add child node to a parent
  const handleAddChild = useCallback(
    (parentId: string) => {
      const newNode: TreeNodeData = {
        id: generateId(),
        name: 'New Node',
        children: [],
        isExpanded: false
      };

      setTreeData((prevData) =>
        updateNodeInTree(prevData, parentId, (node) => ({
          ...node,
          children: [...(node.children || []), newNode],
          isExpanded: true
        }))
      );
    },
    [updateNodeInTree]
  );

  // Add root level node
  const handleAddRootNode = () => {
    if (newNodeName.trim()) {
      const newNode: TreeNodeData = {
        id: generateId(),
        name: newNodeName.trim(),
        children: [],
        isExpanded: false
      };
      setTreeData((prevData) => [...prevData, newNode]);
      setNewNodeName('');
      setIsAddingRoot(false);
    }
  };

  // Delete node and its children
  const deleteNodeFromTree = (nodes: TreeNodeData[], nodeId: string): TreeNodeData[] => {
    return nodes
      .filter((node) => node.id !== nodeId)
      .map((node) => ({
        ...node,
        children: node.children ? deleteNodeFromTree(node.children, nodeId) : []
      }));
  };

  const handleDelete = useCallback((nodeId: string) => {
    setTreeData((prevData) => deleteNodeFromTree(prevData, nodeId));
  }, []);

  // Rename node
  const handleRename = useCallback(
    (nodeId: string, newName: string) => {
      setTreeData((prevData) =>
        updateNodeInTree(prevData, nodeId, (node) => ({
          ...node,
          name: newName
        }))
      );
    },
    [updateNodeInTree]
  );

  // Move node (drag and drop)
  const findNodeAndRemove = (
    nodes: TreeNodeData[],
    nodeId: string
  ): { nodes: TreeNodeData[]; removedNode: TreeNodeData | null } => {
    let removedNode: TreeNodeData | null = null;

    const newNodes = nodes.filter((node) => {
      if (node.id === nodeId) {
        removedNode = node;
        return false;
      }
      return true;
    });

    if (!removedNode) {
      // Search in children
      return {
        nodes: newNodes.map((node) => {
          if (node.children) {
            const result = findNodeAndRemove(node.children, nodeId);
            if (result.removedNode) {
              removedNode = result.removedNode;
            }
            return { ...node, children: result.nodes };
          }
          return node;
        }),
        removedNode
      };
    }

    return { nodes: newNodes, removedNode };
  };

  const insertNodeIntoTree = (
    nodes: TreeNodeData[],
    targetId: string,
    nodeToInsert: TreeNodeData,
    position: 'before' | 'after' | 'inside'
  ): TreeNodeData[] => {
    if (position === 'inside') {
      return nodes.map((node) => {
        if (node.id === targetId) {
          return {
            ...node,
            children: [...(node.children || []), nodeToInsert],
            isExpanded: true
          };
        }
        if (node.children) {
          return {
            ...node,
            children: insertNodeIntoTree(node.children, targetId, nodeToInsert, position)
          };
        }
        return node;
      });
    }

    // Handle before/after positioning
    const result: TreeNodeData[] = [];
    let inserted = false;

    for (const node of nodes) {
      if (node.id === targetId) {
        if (position === 'before') {
          result.push(nodeToInsert);
          result.push(node);
        } else {
          result.push(node);
          result.push(nodeToInsert);
        }
        inserted = true;
      } else {
        if (node.children) {
          const childResult = insertNodeIntoTree(node.children, targetId, nodeToInsert, position);
          result.push({ ...node, children: childResult });
        } else {
          result.push(node);
        }
      }
    }

    if (!inserted) {
      return result;
    }

    return result;
  };

  const handleMoveNode = useCallback(
    (draggedId: string, targetId: string, position: 'before' | 'after' | 'inside') => {
      setTreeData((prevData) => {
        // First, remove the dragged node
        const { nodes, removedNode } = findNodeAndRemove(prevData, draggedId);

        if (!removedNode) {
          return prevData;
        }

        // Then insert it at the new position
        return insertNodeIntoTree(nodes, targetId, removedNode, position);
      });
    },
    []
  );

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="tree-view-container">
        <div className="tree-view-header">
          <h2>📂 File Explorer</h2>
          <button
            className="add-root-btn"
            onClick={() => setIsAddingRoot(true)}
          >
            + Add Folder
          </button>
        </div>

        {isAddingRoot && (
          <div className="add-root-input-wrapper">
            <input
              type="text"
              placeholder="Enter folder name..."
              value={newNodeName}
              onChange={(e) => setNewNodeName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddRootNode();
                if (e.key === 'Escape') {
                  setIsAddingRoot(false);
                  setNewNodeName('');
                }
              }}
              autoFocus
            />
            <button onClick={handleAddRootNode}>Add</button>
            <button
              onClick={() => {
                setIsAddingRoot(false);
                setNewNodeName('');
              }}
            >
              Cancel
            </button>
          </div>
        )}

        <div className="tree-content">
          {treeData.map((node, index) => (
            <TreeNode
              key={node.id}
              node={node}
              depth={0}
              onToggle={handleToggle}
              onAddChild={handleAddChild}
              onDelete={handleDelete}
              onRename={handleRename}
              onLoadChildren={handleLoadChildren}
              onMoveNode={handleMoveNode}
              parentId={null}
              index={index}
            />
          ))}
        </div>

        <div className="tree-instructions">
          <p><strong>Tips:</strong></p>
          <ul>
            <li>Double-click to rename a node</li>
            <li>Drag and drop to reorder or move nodes</li>
            <li>Click + to add child nodes</li>
            <li>Some folders load content on first expand</li>
          </ul>
        </div>
      </div>
    </DndProvider>
  );
};

export default TreeView;
