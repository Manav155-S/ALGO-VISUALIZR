import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import EmotionTracker from "./EmotionTracker";
import CodeSmellPanel from "./CodeSmellPanel";
import TreeCanvas from "./TreeCanvas";
import { BookOpen, Users, Clock, Trophy, TrendingUp, RotateCcw, Play, GitBranch, Plus, Trash2, Search } from 'lucide-react';

export default function TreeVisualizer() {
  const [tree, setTree] = useState({
    value: 50,
    left: {
      value: 30,
      left: { value: 20, left: null, right: null },
      right: { value: 40, left: null, right: null }
    },
    right: {
      value: 70,
      left: { value: 60, left: null, right: null },
      right: { value: 80, left: null, right: null }
    }
  });
  
  const [visiting, setVisiting] = useState([]);
  const [visited, setVisited] = useState([]);
  const [currentNode, setCurrentNode] = useState(null);
  const [traversalPath, setTraversalPath] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState(800);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('inorder');
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState('balanced');
  const [maxPathSum, setMaxPathSum] = useState(null);
  const [pathHighlight, setPathHighlight] = useState([]);
  const [queue, setQueue] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [searchValue, setSearchValue] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [treeType, setTreeType] = useState('bst'); // 'bst', 'avl', 'rbt'
  const [inputMode, setInputMode] = useState('bst'); // 'bst' or 'levelorder'
  const [operationCount, setOperationCount] = useState(0);
  
  const operationsRef = useRef(0);

  // Tree scenarios with meaningful data
  const scenarios = {
    balanced: {
      title: "Balanced BST",
      icon: "⚖️",
      description: "Perfect binary search tree structure",
      tree: {
        value: 50,
        left: {
          value: 30,
          left: { value: 20, left: null, right: null },
          right: { value: 40, left: null, right: null }
        },
        right: {
          value: 70,
          left: { value: 60, left: null, right: null },
          right: { value: 80, left: null, right: null }
        }
      },
      context: "Optimal for search operations - O(log n)"
    },
    complete: {
      title: "Complete Tree",
      icon: "🔲",
      description: "All levels filled except possibly last",
      tree: {
        value: 1,
        left: {
          value: 2,
          left: { value: 4, left: null, right: null },
          right: { value: 5, left: null, right: null }
        },
        right: {
          value: 3,
          left: { value: 6, left: null, right: null },
          right: null
        }
      },
      context: "Efficient for heap operations"
    },
    pathSum: {
      title: "Max Path Sum",
      icon: "💎",
      description: "Tree optimized for path sum problems",
      tree: {
        value: 10,
        left: {
          value: 5,
          left: { value: 3, left: null, right: null },
          right: { value: 7, left: null, right: null }
        },
        right: {
          value: -3,
          left: { value: 11, left: null, right: null },
          right: { value: 2, left: null, right: null }
        }
      },
      context: "Find maximum sum path between any two nodes"
    },
    avl: {
      title: "AVL Tree",
      icon: "🏗️",
      description: "Self-balancing binary search tree",
      tree: {
        value: 30,
        height: 3,
        left: {
          value: 20,
          height: 2,
          left: { value: 10, height: 1, left: null, right: null },
          right: { value: 25, height: 1, left: null, right: null }
        },
        right: {
          value: 40,
          height: 2,
          left: { value: 35, height: 1, left: null, right: null },
          right: { value: 50, height: 1, left: null, right: null }
        }
      },
      context: "Height difference ≤ 1 for all nodes - O(log n) guaranteed"
    },
    redblack: {
      title: "Red-Black Tree",
      icon: "🔴⚫",
      description: "Self-balancing tree with color properties",
      tree: {
        value: 20,
        color: 'black',
        left: {
          value: 10,
          color: 'red',
          left: { value: 5, color: 'black', left: null, right: null },
          right: { value: 15, color: 'black', left: null, right: null }
        },
        right: {
          value: 30,
          color: 'red',
          left: { value: 25, color: 'black', left: null, right: null },
          right: { value: 40, color: 'black', left: null, right: null }
        }
      },
      context: "Red nodes have black children - O(log n) operations"
    },
    custom: {
      title: "Custom Tree",
      icon: "✏️",
      description: "Build your own tree structure",
      tree: { value: 50, left: null, right: null },
      context: "Add nodes interactively to create your tree"
    }
  };

  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const resetStates = () => {
  setVisiting([]);
  setVisited([]);
  setCurrentNode(null);
  setTraversalPath([]);
  setMaxPathSum(null);
  setPathHighlight([]);
  setQueue([]);
  setSearchResult(null);
  // Don't reset totalOperations - only reset current operation count
  operationsRef.current = 0;
};

  const loadScenario = (scenarioKey) => {
    if (isRunning) return;
    setSelectedScenario(scenarioKey);
    const scenario = scenarios[scenarioKey];
    setTree(scenario.tree);
    resetStates();
  };

  // BST Insert Function
  const insertNode = (root, value) => {
    if (!root) {
      return { value: parseInt(value), left: null, right: null };
    }
    
    if (parseInt(value) < root.value) {
      root.left = insertNode(root.left, value);
    } else if (parseInt(value) > root.value) {
      root.right = insertNode(root.right, value);
    }
    
    return root;
  };

  // BST Delete Function
  const deleteNode = (root, value) => {
    if (!root) return null;
    
    if (parseInt(value) < root.value) {
      root.left = deleteNode(root.left, value);
    } else if (parseInt(value) > root.value) {
      root.right = deleteNode(root.right, value);
    } else {
      // Node to delete found
      if (!root.left) return root.right;
      if (!root.right) return root.left;
      
      // Node with two children - find inorder successor
      let minNode = root.right;
      while (minNode.left) {
        minNode = minNode.left;
      }
      
      root.value = minNode.value;
      root.right = deleteNode(root.right, minNode.value);
    }
    
    return root;
  };

  // Search Function
 const searchNodeBST = async (root, value, path = []) => {
  if (!root) {
    setSearchResult({ found: false, path });
    return false;
  }
  
  const nodeId = `${root.value}`;
  const currentPath = [...path, root.value];
  
  setCurrentNode(nodeId);
  setVisiting([nodeId]);
  operationsRef.current += 1; // Add operation count
  setOperationCount(operationsRef.current); 
  await sleep(speed);
  
  if (root.value === parseInt(value)) {
    setSearchResult({ found: true, node: root.value, path: currentPath });
    setPathHighlight([nodeId]);
    return true;
  }
  
  setVisited(prev => [...prev, nodeId]);
  
  if (parseInt(value) < root.value) {
    return await searchNodeBST(root.left, value, currentPath);
  } else {
    return await searchNodeBST(root.right, value, currentPath);
  }
};
const searchNodeGeneral = async (root, value, path = []) => {
  if (!root) {
    return false;
  }
  
  const nodeId = `${root.value}`;
  setCurrentNode(nodeId);
  setVisiting([nodeId]);
  operationsRef.current += 1; // Add operation count
  setOperationCount(operationsRef.current); 
  await sleep(speed);
  
  const currentPath = [...path, root.value];
  
  if (root.value === parseInt(value)) {
    setSearchResult({ found: true, node: root.value, path: currentPath });
    setPathHighlight([nodeId]);
    return true;
  }
  
  setVisited(prev => [...prev, nodeId]);
  
  // Search both left and right subtrees
  let found = false;
  
  if (root.left) {
    found = await searchNodeGeneral(root.left, value, currentPath);
    if (found) return true;
  }
  
  if (root.right) {
    found = await searchNodeGeneral(root.right, value, currentPath);
    if (found) return true;
  }
  
  return false;
};

  // AVL Tree Height
  const getHeight = (node) => {
    if (!node) return 0;
    return node.height || 0;
  };

  // AVL Tree Balance Factor
  const getBalance = (node) => {
    if (!node) return 0;
    return getHeight(node.left) - getHeight(node.right);
  };

  // AVL Tree Rotations
  const rotateRight = (y) => {
    const x = y.left;
    const T2 = x.right;
    
    x.right = y;
    y.left = T2;
    
    y.height = Math.max(getHeight(y.left), getHeight(y.right)) + 1;
    x.height = Math.max(getHeight(x.left), getHeight(x.right)) + 1;
    
    return x;
  };

  const rotateLeft = (x) => {
    const y = x.right;
    const T2 = y.left;
    
    y.left = x;
    x.right = T2;
    
    x.height = Math.max(getHeight(x.left), getHeight(x.right)) + 1;
    y.height = Math.max(getHeight(y.left), getHeight(y.right)) + 1;
    
    return y;
  };

  // Handle user input for adding nodes
  const handleAddNode = () => {
    if (!inputValue.trim() || isNaN(inputValue)) {
      alert('Please enter a valid number');
      return;
    }
    
    const newTree = insertNode({ ...tree }, inputValue);
    setTree(newTree);
    setInputValue('');
    resetStates();
  };

  // Handle user input for deleting nodes
  const handleDeleteNode = () => {
    if (!inputValue.trim() || isNaN(inputValue)) {
      alert('Please enter a valid number');
      return;
    }
    
    const newTree = deleteNode({ ...tree }, inputValue);
    if (newTree) {
      setTree(newTree);
    } else {
      setTree({ value: null, left: null, right: null });
    }
    setInputValue('');
    resetStates();
  };

  // Handle search
 const handleSearch = async () => {
  if (!searchValue.trim() || isNaN(searchValue)) {
    alert('Please enter a valid number to search');
    return;
  }
  
  if (isRunning) return;
  
  setIsRunning(true);
  resetStates();
  operationsRef.current = 0; // Reset operation count
  
  try {
    let found = false;
    
    // Use appropriate search function based on input mode
    if (inputMode === 'bst') {
      found = await searchNodeBST(tree, searchValue);
    } else {
      found = await searchNodeGeneral(tree, searchValue);
    }
    
    // Set "not found" result if not found in level-order mode
    if (!found && inputMode === 'levelorder') {
      setSearchResult({ found: false, path: [] });
    }
  } finally {
    setIsRunning(false);
  }
};

  // Build tree from array input
  const buildTreeFromArray = () => {
  if (inputMode === 'bst') {
    // Existing BST logic
    const values = inputValue.split(',').map(v => v.trim()).filter(v => v && !isNaN(v));
    if (values.length === 0) {
      alert('Please enter comma-separated numbers (e.g., 50,30,70,20,40)');
      return;
    }
    
    let newTree = null;
    values.forEach(value => {
      newTree = insertNode(newTree, value);
    });
    
    if (newTree) {
      setTree(newTree);
      setInputValue('');
      resetStates();
    }
  } else if (inputMode === 'levelorder') {
    // New level-order logic
    const rawValues = inputValue.split(',').map(v => v.trim());
    if (rawValues.length === 0) {
      alert('Please enter comma-separated values (e.g., 1,2,3,null,null,4,5)');
      return;
    }
    
    const values = rawValues.map(v => {
      if (v === 'null' || v === 'NULL' || v === '') return null;
      if (isNaN(v)) {
        alert(`Invalid value: ${v}. Use numbers or 'null' for empty nodes.`);
        return;
      }
      return parseInt(v);
    });
    
    const newTree = buildTreeFromLevelOrder(values);
    if (newTree) {
      setTree(newTree);
      setInputValue('');
      resetStates();
    } else {
      alert('Could not build tree from provided values');
    }
  }
};

  // Helper function to get all nodes with positions
  const getAllNodes = (node, x = 0, y = 0, level = 0, nodes = []) => {
    if (!node) return nodes;
    
    const nodeData = { 
      value: node.value, 
      x, 
      y, 
      level,
      id: `${x}-${y}-${node.value}`,
      color: node.color || 'default'
    };
    nodes.push(nodeData);
    
    const spacing = Math.max(100, 200 / (level + 1));
    if (node.left) {
      getAllNodes(node.left, x - spacing, y + 80, level + 1, nodes);
    }
    if (node.right) {
      getAllNodes(node.right, x + spacing, y + 80, level + 1, nodes);
    }
    
    return nodes;
  };
const buildTreeFromLevelOrder = (values) => {
  if (!values || values.length === 0 || values[0] === null || values[0] === undefined) {
    return null;
  }
  
  const root = { value: values[0], left: null, right: null };
  const queue = [root];
  let i = 1;
  
  while (queue.length > 0 && i < values.length) {
    const node = queue.shift();
    
    // Left child
    if (i < values.length && values[i] !== null && values[i] !== undefined) {
      node.left = { value: values[i], left: null, right: null };
      queue.push(node.left);
    }
    i++;
    
    // Right child
    if (i < values.length && values[i] !== null && values[i] !== undefined) {
      node.right = { value: values[i], left: null, right: null };
      queue.push(node.right);
    }
    i++;
  }
  
  return root;
};
  // Inorder Traversal (Left, Root, Right)
  const inorderTraversal = async (node, path = []) => {
    if (!node) return path;
    
    const nodeId = `${node.value}`;
    
    // Visit left subtree
    if (node.left) {
      setCurrentNode(nodeId);
      setVisiting([nodeId]);
      await sleep(speed);
      await inorderTraversal(node.left, path);
    }
    
    // Visit root
    setCurrentNode(nodeId);
    setVisiting([nodeId]);
    operationsRef.current += 1;
    setOperationCount(operationsRef.current); 
    await sleep(speed);
    
    path.push(node.value);
    setVisited(prev => [...prev, nodeId]);
    setTraversalPath([...path]);
    await sleep(speed);
    
    // Visit right subtree
    if (node.right) {
      await inorderTraversal(node.right, path);
    }
    
    setVisiting([]);
    return path;
  };

  // Preorder Traversal (Root, Left, Right)
  const preorderTraversal = async (node, path = []) => {
    if (!node) return path;
    
    const nodeId = `${node.value}`;
    
    // Visit root first
    setCurrentNode(nodeId);
    setVisiting([nodeId]);
    operationsRef.current += 1;
    setOperationCount(operationsRef.current); 
    await sleep(speed);
    
    path.push(node.value);
    setVisited(prev => [...prev, nodeId]);
    setTraversalPath([...path]);
    await sleep(speed);
    
    // Visit left subtree
    if (node.left) {
      await preorderTraversal(node.left, path);
    }
    
    // Visit right subtree
    if (node.right) {
      await preorderTraversal(node.right, path);
    }
    
    setVisiting([]);
    return path;
  };

  // Postorder Traversal (Left, Right, Root)
  const postorderTraversal = async (node, path = []) => {
    if (!node) return path;
    
    const nodeId = `${node.value}`;
    
    // Visit left subtree
    if (node.left) {
      setCurrentNode(nodeId);
      setVisiting([nodeId]);
      await sleep(speed);
      await postorderTraversal(node.left, path);
    }
    
    // Visit right subtree
    if (node.right) {
      setCurrentNode(nodeId);
      setVisiting([nodeId]);
      await sleep(speed);
      await postorderTraversal(node.right, path);
    }
    
    // Visit root last
    setCurrentNode(nodeId);
    setVisiting([nodeId]);
    operationsRef.current += 1;
    setOperationCount(operationsRef.current); 
    await sleep(speed);
    
    path.push(node.value);
    setVisited(prev => [...prev, nodeId]);
    setTraversalPath([...path]);
    await sleep(speed);
    
    setVisiting([]);
    return path;
  };

  // Level Order Traversal (BFS)
  const levelOrderTraversal = async () => {
    if (!tree) return;
    
    const queue = [tree];
    const path = [];
    setQueue([tree.value]);
    
    while (queue.length > 0) {
      const node = queue.shift();
      const nodeId = `${node.value}`;
      
      // Update queue display
      setQueue(queue.map(n => n.value));
      
      // Visit current node
      setCurrentNode(nodeId);
      setVisiting([nodeId]);
      operationsRef.current += 1;
      setOperationCount(operationsRef.current); 
      await sleep(speed);
      
      path.push(node.value);
      setVisited(prev => [...prev, nodeId]);
      setTraversalPath([...path]);
      await sleep(speed);
      
      // Add children to queue
      if (node.left) {
        queue.push(node.left);
      }
      if (node.right) {
        queue.push(node.right);
      }
      
      setQueue(queue.map(n => n.value));
      await sleep(speed / 2);
    }
    
    setVisiting([]);
    setQueue([]);
  };

  // Max Path Sum Algorithm
  const maxPathSumHelper = async (node, globalMax = { value: -Infinity }) => {
    if (!node) return 0;
    
    const nodeId = `${node.value}`;
    setCurrentNode(nodeId);
    setVisiting([nodeId]);
    await sleep(speed);
    
    // Get max sum from left and right subtrees
    const leftMax = Math.max(0, await maxPathSumHelper(node.left, globalMax));
    const rightMax = Math.max(0, await maxPathSumHelper(node.right, globalMax));
    
    // Current path sum including this node
    const currentMax = node.value + leftMax + rightMax;
    
    // Update global maximum
    if (currentMax > globalMax.value) {
      globalMax.value = currentMax;
      setMaxPathSum(currentMax);
      
      // Highlight the path
      const pathNodes = [nodeId];
      if (leftMax > 0 && node.left) pathNodes.push(`${node.left.value}`);
      if (rightMax > 0 && node.right) pathNodes.push(`${node.right.value}`);
      setPathHighlight(pathNodes);
    }
    
    setVisited(prev => [...prev, nodeId]);
    operationsRef.current += 1;
    setOperationCount(operationsRef.current); 
    await sleep(speed);
    
    // Return max path sum that can be extended to parent
    return node.value + Math.max(leftMax, rightMax);
  };

 const findMaxPathSum = async () => {
  const globalMax = { value: -Infinity };
  await maxPathSumHelper(tree, globalMax);
};
 const startTraversal = async () => {
  if (isRunning) return;
  
  setIsRunning(true);
  resetStates();
  operationsRef.current = 0; // Reset operation count
  
  try {
    switch (selectedAlgorithm) {
      case 'inorder':
        await inorderTraversal(tree);
        break;
      case 'preorder':
        await preorderTraversal(tree);
        break;
      case 'postorder':
        await postorderTraversal(tree);
        break;
      case 'levelorder':
        await levelOrderTraversal();
        break;
      case 'maxpath':
        await findMaxPathSum();
        break;
      default:
        await inorderTraversal(tree);
    }
  } finally {
    setIsRunning(false);
  }
};
  const reset = () => {
    if (isRunning) return;
    loadScenario(selectedScenario);
  };

  const getAlgorithmName = () => {
    const names = {
      inorder: 'Inorder Traversal',
      preorder: 'Preorder Traversal',
      postorder: 'Postorder Traversal',
      levelorder: 'Level Order (BFS)',
      maxpath: 'Max Path Sum'
    };
    return names[selectedAlgorithm] || 'Inorder Traversal';
  };

  const currentScenario = scenarios[selectedScenario];

 return (
    <main className="px-6 py-10 max-w-7xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-green-700 mb-4 flex items-center justify-center gap-3">
          🌳
          Tree Algorithm Visualizer
        </h1>
        <p className="text-lg text-gray-600 mb-6">
          Interactive tree traversal and algorithm visualizations - {getAlgorithmName()}
        </p>

        {/* User Input Section */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center justify-center gap-2">
            ✏️ Build Your Tree Interactively
          </h3>
          
          {/* Input Mode Selection */}
          <div className="mb-4 flex justify-center">
            <div className="bg-white rounded-lg p-1 border border-gray-300">
              <button
                onClick={() => setInputMode('bst')}
                className={`px-4 py-2 rounded-md transition ${
                  inputMode === 'bst' 
                    ? 'bg-blue-500 text-white' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                BST Mode
              </button>
              <button
                onClick={() => setInputMode('levelorder')}
                className={`px-4 py-2 rounded-md transition ${
                  inputMode === 'levelorder' 
                    ? 'bg-blue-500 text-white' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Level-Order Mode
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Tree Building Input */}
            <div className="bg-white rounded-lg p-4">
              <h4 className="font-semibold text-gray-700 mb-3 text-center">
                {inputMode === 'bst' ? 'Build BST from Array' : 'Build Tree from Level-Order'}
              </h4>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={
                    inputMode === 'bst' 
                      ? "Enter comma-separated values (e.g., 50,30,70,20,40)" 
                      : "Enter level-order values (e.g., 1,2,3,null,null,4,5)"
                  }
                  className="flex-1 px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={isRunning}
                />
              </div>
              
              <button
                onClick={buildTreeFromArray}
                disabled={isRunning}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 transition"
              >
                {inputMode === 'bst' ? 'Build BST' : 'Build Tree from Level-Order'}
              </button>
              
              {inputMode === 'levelorder' && (
                <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded mt-3">
                  <strong>Examples:</strong><br/>
                  • Complete tree: "1,2,3,4,5,6,7"<br/>
                  • With nulls: "1,2,3,null,null,4,5"<br/>
                  • Use 'null' for empty nodes
                </div>
              )}
            </div>

            {/* Search Node */}
            <div className="bg-white rounded-lg p-4">
              <h4 className="font-semibold text-gray-700 mb-3 text-center">Search Node</h4>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Enter number to search"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={isRunning}
                />
                <button
                  onClick={handleSearch}
                  disabled={isRunning}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 transition flex items-center gap-1"
                >
                  <Search className="w-4 h-4" />
                  Search
                </button>
              </div>
              {searchResult && (
                <div className={`p-2 rounded text-sm ${
                  searchResult.found 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {searchResult.found 
                    ? `✅ Found node ${searchResult.node}!` 
                    : `❌ Node not found`}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tree Scenarios */}
        <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center justify-center gap-2">
            <GitBranch className="w-5 h-5" />
            Tree Structure Scenarios
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
            {Object.entries(scenarios).map(([key, scenario]) => (
              <button
                key={key}
                onClick={() => loadScenario(key)}
                disabled={isRunning}
                className={`p-3 rounded-lg border-2 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed ${
                  selectedScenario === key 
                    ? 'border-green-500 bg-green-100 shadow-lg' 
                    : 'border-gray-200 bg-white hover:bg-gray-50'
                }`}
              >
                <div className="text-2xl mb-1">{scenario.icon}</div>
                <div className="text-sm font-semibold text-gray-800">{scenario.title}</div>
              </button>
            ))}
          </div>
          
          {/* Current Scenario Info */}
          <div className="bg-white rounded-lg p-4 border-l-4 border-green-500">
            <h4 className="font-bold text-gray-800 mb-1">{currentScenario.title}</h4>
            <p className="text-sm text-gray-600 mb-2">{currentScenario.description}</p>
            <p className="text-xs text-green-600 italic">💡 {currentScenario.context}</p>
          </div>
        </div>
        
        <div className="bg-gray-100 rounded-lg p-8 mb-6">
          {/* Emotion Tracker */}
          <div className="mb-6 flex justify-center">
            <div className="w-80">
              <EmotionTracker operations={operationsRef} isRunning={isRunning} />
            </div>
          </div>

          {/* Controls */}
          <div className="mb-6">
            {/* Algorithm Selection */}
            <div className="mb-4">
              <label className="block text-gray-700 font-semibold mb-2">Select Algorithm:</label>
              <select
                value={selectedAlgorithm}
                onChange={(e) => setSelectedAlgorithm(e.target.value)}
                disabled={isRunning}
                className="px-4 py-2 border border-gray-300 rounded font-semibold bg-white disabled:bg-gray-200 transition"
              >
                <option value="inorder">Inorder Traversal (Left → Root → Right)</option>
                <option value="preorder">Preorder Traversal (Root → Left → Right)</option>
                <option value="postorder">Postorder Traversal (Left → Right → Root)</option>
                <option value="levelorder">Level Order Traversal (BFS)</option>
                <option value="maxpath">Max Path Sum Algorithm</option>
              </select>
            </div>

            <div className="flex justify-center gap-4 mb-4 flex-wrap">
              <button
                onClick={startTraversal}
                disabled={isRunning}
                className="px-4 py-2 bg-green-600 text-white rounded font-semibold hover:bg-green-700 disabled:bg-gray-400 transition flex items-center gap-2"
              >
                <Play className="w-4 h-4" />
                {isRunning ? 'Running...' : `Start ${getAlgorithmName()}`}
              </button>
              <button
                onClick={reset}
                disabled={isRunning}
                className="px-4 py-2 bg-gray-600 text-white rounded font-semibold hover:bg-gray-700 disabled:bg-gray-400 transition flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
            </div>
            
            <div className="flex justify-center items-center gap-4">
              <label className="text-gray-700 font-semibold flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Speed:
              </label>
              <input
                type="range"
                min="200"
                max="1500"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                disabled={isRunning}
                className="w-32"
              />
              <span className="text-gray-600">{speed}ms</span>
            </div>
          </div>

          {/* Legend */}
          <div className="flex justify-center gap-4 mb-6 text-sm flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-300 rounded-full border-2 border-gray-400"></div>
              <span>Unvisited</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-400 rounded-full border-2 border-yellow-600"></div>
              <span>Currently Visiting</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-400 rounded-full border-2 border-green-600"></div>
              <span>Visited</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-purple-400 rounded-full border-2 border-purple-600"></div>
              <span>Path Highlight</span>
            </div>
           <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-400 rounded-full border-2 border-red-600"></div>
              <span>Search Result</span>
            </div>
          </div>

          {/* Tree Canvas */}
          <div className="bg-white rounded-lg p-4 border-2 border-gray-200 mb-6">
            <TreeCanvas
              tree={tree}
              visiting={visiting}
              visited={visited}
              currentNode={currentNode}
              pathHighlight={pathHighlight}
            />
          </div>

          {/* Status Panel */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {/* Traversal Path */}
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Traversal Path
              </h4>
              <div className="text-sm">
                {traversalPath.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {traversalPath.map((value, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-mono"
                      >
                        {value}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-gray-500">No path yet</span>
                )}
              </div>
            </div>

            {/* Queue Status (for BFS) */}
            {selectedAlgorithm === 'levelorder' && (
              <div className="bg-white rounded-lg p-4 border border-gray-200">
                <h4 className="font-semibold text-gray-700 mb-2">Queue Status</h4>
                <div className="text-sm">
                  {queue.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {queue.map((value, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-orange-100 text-orange-800 rounded text-xs font-mono"
                        >
                          {value}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-gray-500">Queue empty</span>
                  )}
                </div>
              </div>
            )}

            {/* Max Path Sum */}
            {selectedAlgorithm === 'maxpath' && maxPathSum !== null && (
              <div className="bg-white rounded-lg p-4 border border-gray-200">
                <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <Trophy className="w-4 h-4" />
                  Max Path Sum
                </h4>
                <div className="text-2xl font-bold text-purple-600">{maxPathSum}</div>
              </div>
            )}

            {/* Operations Counter */}
            <div className="bg-white rounded-lg p-4 border border-gray-200">
  <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
    <TrendingUp className="w-4 h-4" />
    Operations Count
  </h4>
  <div className="text-2xl font-bold text-green-600">
    {operationCount}
    {isRunning && <span className="text-sm text-gray-500 ml-2">running...</span>}
  </div>
  <div className="text-xs text-gray-500 mt-1">
    Node comparisons/visits
  </div>
</div>
          </div>

          {/* Algorithm Info */}
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <h4 className="font-semibold text-gray-700 mb-3">Algorithm Information</h4>
            <div className="text-sm text-gray-600">
              {selectedAlgorithm === 'inorder' && (
                <div>
                  <p className="mb-2"><strong>Inorder Traversal (DFS):</strong> Left → Root → Right</p>
                  <p className="mb-2"><strong>Use Cases:</strong> Getting sorted order in BST, expression evaluation</p>
                  <p><strong>Time Complexity:</strong> O(n) | <strong>Space Complexity:</strong> O(h) where h is height</p>
                </div>
              )}
              {selectedAlgorithm === 'preorder' && (
                <div>
                  <p className="mb-2"><strong>Preorder Traversal (DFS):</strong> Root → Left → Right</p>
                  <p className="mb-2"><strong>Use Cases:</strong> Creating copy of tree, prefix expressions</p>
                  <p><strong>Time Complexity:</strong> O(n) | <strong>Space Complexity:</strong> O(h) where h is height</p>
                </div>
              )}
              {selectedAlgorithm === 'postorder' && (
                <div>
                  <p className="mb-2"><strong>Postorder Traversal (DFS):</strong> Left → Right → Root</p>
                  <p className="mb-2"><strong>Use Cases:</strong> Deleting tree, postfix expressions, calculating size</p>
                  <p><strong>Time Complexity:</strong> O(n) | <strong>Space Complexity:</strong> O(h) where h is height</p>
                </div>
              )}
              {selectedAlgorithm === 'levelorder' && (
                <div>
                  <p className="mb-2"><strong>Level Order Traversal (BFS):</strong> Visit nodes level by level</p>
                  <p className="mb-2"><strong>Use Cases:</strong> Level-wise processing, finding shortest path</p>
                  <p><strong>Time Complexity:</strong> O(n) | <strong>Space Complexity:</strong> O(w) where w is max width</p>
                </div>
              )}
              {selectedAlgorithm === 'maxpath' && (
                <div>
                  <p className="mb-2"><strong>Maximum Path Sum:</strong> Find path with maximum sum between any two nodes</p>
                  <p className="mb-2"><strong>Use Cases:</strong> Dynamic programming on trees, optimization problems</p>
                  <p><strong>Time Complexity:</strong> O(n) | <strong>Space Complexity:</strong> O(h) where h is height</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Code Smell Panel */}
      <CodeSmellPanel isOpen={isPanelOpen} onClose={() => setIsPanelOpen(false)} />

      {/* Footer Navigation */}
      <div className="text-center mt-8">
        <div className="flex justify-center gap-4 mb-4 flex-wrap">
          <Link
            to="/algorithms"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
          >
            <BookOpen className="w-5 h-5" />
            Back to Algorithms
          </Link>
          <Link
            to="/collaboration"
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition flex items-center gap-2"
          >
            <Users className="w-5 h-5" />
            Collaborate
          </Link>
          <button
            onClick={() => setIsPanelOpen(true)}
            className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
          >
            Code Smells
          </button>
        </div>
        
        <div className="text-sm text-gray-600">
          <p className="mb-2">🌟 <strong>Pro Tips:</strong></p>
          <ul className="text-left max-w-2xl mx-auto space-y-1">
            <li>• Try different tree structures to see how they affect traversal patterns</li>
            <li>• Experiment with speed control to better understand each step</li>
            <li>• Build custom trees using comma-separated values (BST: "50,30,70,20,40,60,80")</li>
            <li>• Create any tree structure with level-order arrays (General: "1,2,3,4,5,null,6")</li>
            <li>• Use 'null' in level-order arrays to represent empty nodes</li>
            <li>• Compare BST vs General tree structures and their traversal patterns</li>
            <li>• Compare different traversal algorithms on the same tree structure</li>
          </ul>
        </div>
      </div>
    </main>
  );
}