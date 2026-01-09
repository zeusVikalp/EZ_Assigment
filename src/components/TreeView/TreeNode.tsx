import React, { useState, useCallback } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import { TreeNodeData, DragItem } from '../../types';
import { fetchChildNodes } from '../../data/mockData';
import './TreeView.css';

interface TreeNodeProps {
  node: TreeNodeData;
  depth: number;
  onToggle: (nodeId: string) => void;
  onAddChild: (parentId: string) => void;
  onDelete: (nodeId: string) => void;
  onRename: (nodeId: string, newName: string) => void;
  onLoadChildren: (nodeId: string, children: TreeNodeData[]) => void;
  onMoveNode: (draggedId: string, targetId: string, position: 'before' | 'after' | 'inside') => void;
  parentId: string | null;
  index: number;
}

const ITEM_TYPE = 'TREE_NODE';

const TreeNode: React.FC<TreeNodeProps> = ({
  node,
  depth,
  onToggle,
  onAddChild,
  onDelete,
  onRename,
  onLoadChildren,
  onMoveNode,
  parentId,
  index
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(node.name);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Handle expand/collapse with lazy loading
  const handleToggle = useCallback(async () => {
    if (node.hasChildren && (!node.children || node.children.length === 0) && !node.isLoading) {
      // Need to load children first
      const children = await fetchChildNodes(node.id);
      onLoadChildren(node.id, children);
    }
    onToggle(node.id);
  }, [node, onToggle, onLoadChildren]);

  // Setup drag functionality
  const [{ isDragging }, drag] = useDrag({
    type: ITEM_TYPE,
    item: { type: ITEM_TYPE, id: node.id, index, parentId },
    collect: (monitor) => ({
      isDragging: monitor.isDragging()
    })
  });

  // Setup drop functionality
  const [{ isOver, canDrop }, drop] = useDrop({
    accept: ITEM_TYPE,
    canDrop: (item: DragItem) => item.id !== node.id,
    drop: (item: DragItem, monitor) => {
      if (!monitor.didDrop()) {
        onMoveNode(item.id, node.id, 'inside');
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver({ shallow: true }),
      canDrop: monitor.canDrop()
    })
  });

  // Handle inline editing
  const handleDoubleClick = () => {
    setIsEditing(true);
    setEditValue(node.name);
  };

  const handleEditSubmit = () => {
    if (editValue.trim() && editValue !== node.name) {
      onRename(node.id, editValue.trim());
    }
    setIsEditing(false);
  };

  const handleEditKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleEditSubmit();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setEditValue(node.name);
    }
  };

  // Handle delete with confirmation
  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    onDelete(node.id);
    setShowDeleteConfirm(false);
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
  };

  const hasVisibleChildren = node.children && node.children.length > 0;
  const showExpandIcon = hasVisibleChildren || node.hasChildren;

  return (
    <div className="tree-node-wrapper">
      <div
        ref={(nodeRef) => drag(drop(nodeRef))}
        className={`tree-node ${isDragging ? 'dragging' : ''} ${isOver && canDrop ? 'drop-target' : ''}`}
        style={{ paddingLeft: `${depth * 20}px` }}
      >
        {/* Expand/Collapse toggle */}
        <span
          className={`expand-icon ${showExpandIcon ? 'clickable' : 'hidden'}`}
          onClick={showExpandIcon ? handleToggle : undefined}
        >
          {node.isLoading ? (
            <span className="loading-spinner">⟳</span>
          ) : showExpandIcon ? (
            node.isExpanded ? '▼' : '▶'
          ) : (
            ''
          )}
        </span>

        {/* Node icon based on type */}
        <span className={`node-icon ${hasVisibleChildren || node.hasChildren ? 'folder' : 'file'}`}>
          {hasVisibleChildren || node.hasChildren ? (node.isExpanded ? '📂' : '📁') : '📄'}
        </span>

        {/* Node name (editable) */}
        {isEditing ? (
          <input
            type="text"
            className="edit-input"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleEditSubmit}
            onKeyDown={handleEditKeyDown}
            autoFocus
          />
        ) : (
          <span className="node-name" onDoubleClick={handleDoubleClick}>
            {node.name}
          </span>
        )}

        {/* Action buttons */}
        <div className="node-actions">
          <button
            className="action-btn add-btn"
            onClick={() => onAddChild(node.id)}
            title="Add child node"
          >
            +
          </button>
          <button
            className="action-btn delete-btn"
            onClick={handleDeleteClick}
            title="Delete node"
          >
            ×
          </button>
        </div>
      </div>

      {/* Delete confirmation modal */}
      {showDeleteConfirm && (
        <div className="delete-confirm-overlay">
          <div className="delete-confirm-modal">
            <p>Delete "{node.name}" and all its children?</p>
            <div className="confirm-buttons">
              <button className="confirm-yes" onClick={confirmDelete}>Yes, Delete</button>
              <button className="confirm-no" onClick={cancelDelete}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Render children recursively */}
      {node.isExpanded && node.children && (
        <div className="tree-children">
          {node.children.map((child, childIndex) => (
            <TreeNode
              key={child.id}
              node={child}
              depth={depth + 1}
              onToggle={onToggle}
              onAddChild={onAddChild}
              onDelete={onDelete}
              onRename={onRename}
              onLoadChildren={onLoadChildren}
              onMoveNode={onMoveNode}
              parentId={node.id}
              index={childIndex}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default TreeNode;
