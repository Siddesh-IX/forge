'use client';

import { useState } from 'react';
import FolderIcon from '@mui/icons-material/Folder';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import type { FolderNode } from '@/types';
import styles from './FolderTree.module.scss';

interface FolderTreeProps {
  nodes: FolderNode[];
}

interface TreeNodeProps {
  node: FolderNode;
  depth: number;
}

function TreeNode({ node, depth }: TreeNodeProps) {
  const [expanded, setExpanded] = useState(true);
  const isFolder = node.type === 'folder';

  return (
    <div className={styles['folder-tree__node']}>
      <div
        className={styles['folder-tree__row']}
        style={{ paddingLeft: `${depth * 20}px` }}
        onClick={() => isFolder && setExpanded(!expanded)}
        role={isFolder ? 'button' : undefined}
        tabIndex={isFolder ? 0 : undefined}
        onKeyDown={(e) => {
          if (isFolder && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            setExpanded(!expanded);
          }
        }}
      >
        <span className={styles['folder-tree__icon']}>
          {isFolder ? (
            expanded ? (
              <FolderOpenIcon fontSize="small" />
            ) : (
              <FolderIcon fontSize="small" />
            )
          ) : (
            <InsertDriveFileOutlinedIcon fontSize="small" />
          )}
        </span>
        <span
          className={
            isFolder ? styles['folder-tree__folder-name'] : styles['folder-tree__file-name']
          }
        >
          {node.name}
        </span>
      </div>
      {isFolder && expanded && node.children && (
        <div className={styles['folder-tree__children']}>
          {node.children.map((child) => (
            <TreeNode key={child.name} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function FolderTree({ nodes }: FolderTreeProps) {
  return (
    <div className={styles['folder-tree']}>
      {nodes.map((node) => (
        <TreeNode key={node.name} node={node} depth={0} />
      ))}
    </div>
  );
}
