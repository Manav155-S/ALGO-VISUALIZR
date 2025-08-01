import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import EmotionTracker from "./EmotionTracker";
import CodeSmellPanel from "./CodeSmellPanel";
import GraphCanvas from "./GraphCanvas";
import { 
  BookOpen, Users, Clock, Trophy, TrendingUp, RotateCcw, Play, GitBranch, 
  MapPin, Route, Shuffle, Target, Network, Plus, Minus, Edit3, Trash2, 
  Save, X, Check
} from 'lucide-react';

export default function GraphVisualizer() {
  const [graph, setGraph] = useState({
    nodes: [
      { id: 'A', x: 100, y: 100, label: 'A' },
      { id: 'B', x: 300, y: 100, label: 'B' },
      { id: 'C', x: 500, y: 100, label: 'C' },
      { id: 'D', x: 200, y: 250, label: 'D' },
      { id: 'E', x: 400, y: 250, label: 'E' }
    ],
    edges: [
      { from: 'A', to: 'B', weight: 4 },
      { from: 'A', to: 'D', weight: 2 },
      { from: 'B', to: 'C', weight: 3 },
      { from: 'B', to: 'E', weight: 5 },
      { from: 'D', to: 'E', weight: 1 },
      { from: 'C', to: 'E', weight: 2 }
    ]
  });

  const [visitingNodes, setVisitingNodes] = useState([]);
  const [visitedNodes, setVisitedNodes] = useState([]);
  const [visitingEdges, setVisitingEdges] = useState([]);
  const [visitedEdges, setVisitedEdges] = useState([]);
  const [currentNode, setCurrentNode] = useState(null);
  const [traversalPath, setTraversalPath] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState(800);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('dfs');
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState('social');
  const [startNode, setStartNode] = useState('A');
  const [endNode, setEndNode] = useState('E');
  const [distances, setDistances] = useState({});
  const [pathHighlight, setPathHighlight] = useState([]);
  const [queue, setQueue] = useState([]);
  const [stack, setStack] = useState([]);
  const [topologicalOrder, setTopologicalOrder] = useState([]);
  const operationsRef = useRef(0);

  // Custom Graph Input States
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [showNodeForm, setShowNodeForm] = useState(false);
  const [showEdgeForm, setShowEdgeForm] = useState(false);
  const [newNodeData, setNewNodeData] = useState({ id: '', label: '', x: 300, y: 200 });
  const [newEdgeData, setNewEdgeData] = useState({ from: '', to: '', weight: 1 });
  const [nextNodeId, setNextNodeId] = useState(1);

  // Graph scenarios with meaningful data
  const scenarios = {
    custom: {
      title: "Custom Graph",
      icon: "✏️",
      description: "Create your own graph by adding nodes and edges",
      graph: {
        nodes: [],
        edges: []
      }
    },
    social: {
      title: "Social Network",
      icon: "👥",
      description: "Friend connections in social media",
      graph: {
        nodes: [
          { id: 'Alice', x: 150, y: 100, label: 'Alice' },
          { id: 'Bob', x: 350, y: 100, label: 'Bob' },
          { id: 'Carol', x: 550, y: 100, label: 'Carol' },
          { id: 'Dave', x: 250, y: 250, label: 'Dave' },
          { id: 'Eve', x: 450, y: 250, label: 'Eve' }
        ],
        edges: [
          { from: 'Alice', to: 'Bob', weight: 1 },
          { from: 'Alice', to: 'Dave', weight: 1 },
          { from: 'Bob', to: 'Carol', weight: 1 },
          { from: 'Bob', to: 'Eve', weight: 1 },
          { from: 'Dave', to: 'Eve', weight: 1 },
          { from: 'Carol', to: 'Eve', weight: 1 }
        ]
      },
      context: "Explore friend networks and mutual connections"
    },
    city: {
      title: "City Routes",
      icon: "🏙️",
      description: "Transportation network between cities",
      graph: {
        nodes: [
          { id: 'NYC', x: 400, y: 100, label: 'NYC' },
          { id: 'LA', x: 100, y: 200, label: 'LA' },
          { id: 'Chicago', x: 300, y: 150, label: 'Chicago' },
          { id: 'Miami', x: 500, y: 300, label: 'Miami' },
          { id: 'Seattle', x: 200, y: 50, label: 'Seattle' }
        ],
        edges: [
          { from: 'NYC', to: 'Chicago', weight: 790 },
          { from: 'NYC', to: 'Miami', weight: 1280 },
          { from: 'LA', to: 'Chicago', weight: 2015 },
          { from: 'LA', to: 'Seattle', weight: 1135 },
          { from: 'Chicago', to: 'Seattle', weight: 2064 },
          { from: 'Chicago', to: 'Miami', weight: 1377 }
        ]
      },
      context: "Find shortest routes between major cities"
    },
    workflow: {
      title: "Task Dependencies",
      icon: "📋",
      description: "Project workflow with task dependencies",
      graph: {
        nodes: [
          { id: 'Start', x: 100, y: 150, label: 'Start' },
          { id: 'Design', x: 250, y: 100, label: 'Design' },
          { id: 'Code', x: 400, y: 150, label: 'Code' },
          { id: 'Test', x: 550, y: 100, label: 'Test' },
          { id: 'Deploy', x: 550, y: 200, label: 'Deploy' },
          { id: 'Review', x: 250, y: 200, label: 'Review' }
        ],
        edges: [
          { from: 'Start', to: 'Design', weight: 1 },
          { from: 'Start', to: 'Review', weight: 1 },
          { from: 'Design', to: 'Code', weight: 1 },
          { from: 'Code', to: 'Test', weight: 1 },
          { from: 'Code', to: 'Deploy', weight: 1 },
          { from: 'Review', to: 'Deploy', weight: 1 }
        ]
      },
      context: "Manage project dependencies and scheduling"
    },
    maze: {
      title: "Maze Navigation",
      icon: "🧩",
      description: "Pathfinding through obstacles",
      graph: {
        nodes: [
          { id: '1', x: 100, y: 100, label: 'Start' },
          { id: '2', x: 200, y: 100, label: '2' },
          { id: '3', x: 300, y: 100, label: '3' },
          { id: '4', x: 100, y: 200, label: '4' },
          { id: '5', x: 300, y: 200, label: '5' },
          { id: '6', x: 400, y: 150, label: 'Exit' }
        ],
        edges: [
          { from: '1', to: '2', weight: 1 },
          { from: '1', to: '4', weight: 1 },
          { from: '2', to: '3', weight: 1 },
          { from: '3', to: '5', weight: 1 },
          { from: '3', to: '6', weight: 1 },
          { from: '4', to: '5', weight: 2 },
          { from: '5', to: '6', weight: 1 }
        ]
      },
      context: "Navigate through maze-like structures efficiently"
    },
    weighted: {
      title: "Weighted Network",
      icon: "⚖️",
      description: "Network with varying connection costs",
      graph: {
        nodes: [
          { id: 'A', x: 200, y: 100, label: 'A' },
          { id: 'B', x: 400, y: 100, label: 'B' },
          { id: 'C', x: 500, y: 200, label: 'C' },
          { id: 'D', x: 300, y: 250, label: 'D' },
          { id: 'E', x: 100, y: 200, label: 'E' }
        ],
        edges: [
          { from: 'A', to: 'B', weight: 10 },
          { from: 'A', to: 'E', weight: 3 },
          { from: 'B', to: 'C', weight: 2 },
          { from: 'B', to: 'D', weight: 1 },
          { from: 'C', to: 'D', weight: 8 },
          { from: 'E', to: 'D', weight: 4 }
        ]
      },
      context: "Optimize paths considering connection costs"
    },
    tree: {
      title: "Hierarchical Tree",
      icon: "🌳",
      description: "Tree structure as directed graph",
      graph: {
        nodes: [
          { id: 'Root', x: 300, y: 50, label: 'Root' },
          { id: 'L1', x: 200, y: 150, label: 'L1' },
          { id: 'R1', x: 400, y: 150, label: 'R1' },
          { id: 'L2', x: 150, y: 250, label: 'L2' },
          { id: 'R2', x: 250, y: 250, label: 'R2' },
          { id: 'R3', x: 450, y: 250, label: 'R3' }
        ],
        edges: [
          { from: 'Root', to: 'L1', weight: 1 },
          { from: 'Root', to: 'R1', weight: 1 },
          { from: 'L1', to: 'L2', weight: 1 },
          { from: 'L1', to: 'R2', weight: 1 },
          { from: 'R1', to: 'R3', weight: 1 }
        ]
      },
      context: "Traverse hierarchical data structures"
    }
  };

  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  const resetStates = () => {
    setVisitingNodes([]);
    setVisitedNodes([]);
    setVisitingEdges([]);
    setVisitedEdges([]);
    setCurrentNode(null);
    setTraversalPath([]);
    setDistances({});
    setPathHighlight([]);
    setQueue([]);
    setStack([]);
    setTopologicalOrder([]);
  };

  // Custom Graph Functions
  const createEmptyGraph = () => {
    setGraph({ nodes: [], edges: [] });
    setStartNode('');
    setEndNode('');
    setNextNodeId(1);
    resetStates();
  };

  const generateNodeId = () => {
    const id = `Node${nextNodeId}`;
    setNextNodeId(nextNodeId + 1);
    return id;
  };
  const findNonOverlappingPosition = () => {
    const minDistance = 80; // Minimum distance between nodes
    let attempts = 0;
    const maxAttempts = 50;
    
    while (attempts < maxAttempts) {
      const x = Math.random() * 400 + 100; // Random x between 100-500
      const y = Math.random() * 200 + 100; // Random y between 100-300
      
      // Check if this position is too close to existing nodes
      const tooClose = graph.nodes.some(node => {
        const distance = Math.sqrt(Math.pow(node.x - x, 2) + Math.pow(node.y - y, 2));
        return distance < minDistance;
      });
      
      if (!tooClose) {
        return { x, y };
      }
      
      attempts++;
    }
    
    // If we can't find a non-overlapping position, use a grid-based approach
    const gridSize = 100;
    const cols = Math.floor(500 / gridSize);
    const nodeCount = graph.nodes.length;
    const row = Math.floor(nodeCount / cols);
    const col = nodeCount % cols;
    
    return {
      x: 100 + col * gridSize,
      y: 100 + row * gridSize
    };
  };

const addNode = (nodeData) => {
  const position = findNonOverlappingPosition();

    
    const node = {
      id: nodeData.id || generateNodeId(),
      x: position.x,
      y: position.y,
      label: nodeData.label || nodeData.id || generateNodeId()
    };

    // Check if node ID already exists
    if (graph.nodes.some(n => n.id === node.id)) {
      alert('Node ID already exists! Please choose a different ID.');
      return false;
    }

    setGraph(prev => ({
      ...prev,
      nodes: [...prev.nodes, node]
    }));

    // Set as start node if it's the first node
    if (graph.nodes.length === 0) {
      setStartNode(node.id);
      setEndNode(node.id);
    }

    return true;
  };

  const addEdge = (edgeData) => {
    const edge = {
      from: edgeData.from,
      to: edgeData.to,
      weight: parseInt(edgeData.weight) || 1
    };

    // Validate nodes exist
    if (!graph.nodes.some(n => n.id === edge.from) || !graph.nodes.some(n => n.id === edge.to)) {
      alert('Both nodes must exist before creating an edge!');
      return false;
    }

    // Check if edge already exists
    if (graph.edges.some(e => e.from === edge.from && e.to === edge.to)) {
      alert('Edge already exists between these nodes!');
      return false;
    }

    setGraph(prev => ({
      ...prev,
      edges: [...prev.edges, edge]
    }));

    return true;
  };

  const removeNode = (nodeId) => {
    setGraph(prev => ({
      nodes: prev.nodes.filter(n => n.id !== nodeId),
      edges: prev.edges.filter(e => e.from !== nodeId && e.to !== nodeId)
    }));

    // Update start/end nodes if removed
    if (startNode === nodeId) {
      const remainingNodes = graph.nodes.filter(n => n.id !== nodeId);
      setStartNode(remainingNodes[0]?.id || '');
    }
    if (endNode === nodeId) {
      const remainingNodes = graph.nodes.filter(n => n.id !== nodeId);
      setEndNode(remainingNodes[0]?.id || '');
    }
  };

  const removeEdge = (from, to) => {
    setGraph(prev => ({
      ...prev,
      edges: prev.edges.filter(e => !(e.from === from && e.to === to))
    }));
  };

  const handleNodeFormSubmit = (e) => {
    e.preventDefault();
   if (addNode({ id: newNodeData.id, label: newNodeData.label })) {
  setNewNodeData({ id: '', label: '' });
  setShowNodeForm(false);
}

  };

  const handleEdgeFormSubmit = (e) => {
    e.preventDefault();
    if (addEdge(newEdgeData)) {
      setNewEdgeData({ from: '', to: '', weight: 1 });
      setShowEdgeForm(false);
    }
  };

  const loadScenario = (scenarioKey) => {
    if (isRunning) return;

    const scenario = scenarios[scenarioKey];
    setSelectedScenario(scenarioKey);
    setGraph(scenario.graph);

    // Update start/end node to match new graph
    setStartNode(scenario.graph.nodes[0]?.id || '');
    setEndNode(scenario.graph.nodes[scenario.graph.nodes.length - 1]?.id || '');

    // Set custom mode if custom scenario
    setIsCustomMode(scenarioKey === 'custom');
    
    // Reset next node ID for custom graphs
    if (scenarioKey === 'custom') {
      setNextNodeId(1);
    }

    resetStates();
  };

  const toggleCustomMode = () => {
    if (isRunning) return;
    
    if (!isCustomMode) {
      // Switching to custom mode
      setIsCustomMode(true);
      setSelectedScenario('custom');
      createEmptyGraph();
    } else {
      // Switching back to predefined scenarios
      setIsCustomMode(false);
      loadScenario('social'); // Load default scenario
    }
  };

  // Build adjacency list from graph structure
  const buildAdjacencyList = () => {
    const adjList = {};
    graph.nodes.forEach(node => {
      adjList[node.id] = [];
    });
    graph.edges.forEach(edge => {
      adjList[edge.from].push({ node: edge.to, weight: edge.weight });
      // For undirected graphs, add reverse edge
      if (selectedAlgorithm !== 'topological') {
        adjList[edge.to].push({ node: edge.from, weight: edge.weight });
      }
    });
    return adjList;
  };

  // Depth-First Search
  const dfs = async (startNodeId) => {
    const adjList = buildAdjacencyList();
    const visited = new Set();
    const path = [];
    const stack = [startNodeId];
    setStack([startNodeId]);

    while (stack.length > 0) {
      const nodeId = stack.pop();
      setStack([...stack]);
      
      if (visited.has(nodeId)) continue;

      // Visit current node
      setCurrentNode(nodeId);
      setVisitingNodes([nodeId]);
      operationsRef.current += 1;
      await sleep(speed);

      visited.add(nodeId);
      path.push(nodeId);
      setVisitedNodes(prev => [...prev, nodeId]);
      setTraversalPath([...path]);
      await sleep(speed);

      // Add unvisited neighbors to stack (in reverse order for consistent left-to-right traversal)
      const neighbors = adjList[nodeId] || [];
      for (let i = neighbors.length - 1; i >= 0; i--) {
        const neighbor = neighbors[i];
        if (!visited.has(neighbor.node)) {
          stack.push(neighbor.node);
          setVisitingEdges(prev => [...prev, `${nodeId}-${neighbor.node}`]);
        }
      }
      setStack([...stack]);
      await sleep(speed / 2);
    }

    setVisitingNodes([]);
    setStack([]);
  };

  // Breadth-First Search
  const bfs = async (startNodeId) => {
    const adjList = buildAdjacencyList();
    const visited = new Set();
    const path = [];
    const queue = [startNodeId];
    setQueue([startNodeId]);

    visited.add(startNodeId);

    while (queue.length > 0) {
      const nodeId = queue.shift();
      setQueue([...queue]);

      // Visit current node
      setCurrentNode(nodeId);
      setVisitingNodes([nodeId]);
      operationsRef.current += 1;
      await sleep(speed);

      path.push(nodeId);
      setVisitedNodes(prev => [...prev, nodeId]);
      setTraversalPath([...path]);
      await sleep(speed);

      // Add unvisited neighbors to queue
      const neighbors = adjList[nodeId] || [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor.node)) {
          visited.add(neighbor.node);
          queue.push(neighbor.node);
          setVisitingEdges(prev => [...prev, `${nodeId}-${neighbor.node}`]);
        }
      }
      setQueue([...queue]);
      await sleep(speed / 2);
    }

    setVisitingNodes([]);
    setQueue([]);
  };

  // Dijkstra's Algorithm
  const dijkstra = async (startNodeId, endNodeId) => {
    const adjList = buildAdjacencyList();
    const distances = {};
    const previous = {};
    const unvisited = new Set();

    // Initialize distances
    graph.nodes.forEach(node => {
      distances[node.id] = node.id === startNodeId ? 0 : Infinity;
      previous[node.id] = null;
      unvisited.add(node.id);
    });

    setDistances({...distances});

    while (unvisited.size > 0) {
      // Find unvisited node with minimum distance
      let currentNode = null;
      let minDistance = Infinity;
      for (const node of unvisited) {
        if (distances[node] < minDistance) {
          minDistance = distances[node];
          currentNode = node;
        }
      }

      if (currentNode === null || distances[currentNode] === Infinity) break;

      // Visit current node
      setCurrentNode(currentNode);
      setVisitingNodes([currentNode]);
      operationsRef.current += 1;
      await sleep(speed);

      unvisited.delete(currentNode);
      setVisitedNodes(prev => [...prev, currentNode]);

      // Update distances to neighbors
      const neighbors = adjList[currentNode] || [];
      for (const neighbor of neighbors) {
        if (!unvisited.has(neighbor.node)) continue;

        const newDistance = distances[currentNode] + neighbor.weight;
        if (newDistance < distances[neighbor.node]) {
          distances[neighbor.node] = newDistance;
          previous[neighbor.node] = currentNode;
          setVisitingEdges(prev => [...prev, `${currentNode}-${neighbor.node}`]);
        }
      }

      setDistances({...distances});
      await sleep(speed);

      // If we reached the end node, reconstruct path
      if (currentNode === endNodeId) {
        const shortestPath = [];
        let current = endNodeId;
        while (current !== null) {
          shortestPath.unshift(current);
          current = previous[current];
        }
        setPathHighlight(shortestPath);
        setTraversalPath(shortestPath);
        break;
      }
    }

    setVisitingNodes([]);
  };

  // Topological Sort (Kahn's Algorithm)
  const topologicalSort = async () => {
    const adjList = buildAdjacencyList();
    const inDegree = {};
    const result = [];
    const queue = [];

    // Calculate in-degrees
    graph.nodes.forEach(node => {
      inDegree[node.id] = 0;
    });
    graph.edges.forEach(edge => {
      inDegree[edge.to] += 1;
    });

    // Find nodes with no incoming edges
    graph.nodes.forEach(node => {
      if (inDegree[node.id] === 0) {
        queue.push(node.id);
      }
    });

    setQueue([...queue]);

    while (queue.length > 0) {
      const nodeId = queue.shift();
      setQueue([...queue]);

      // Visit current node
      setCurrentNode(nodeId);
      setVisitingNodes([nodeId]);
      operationsRef.current += 1;
      await sleep(speed);

      result.push(nodeId);
      setVisitedNodes(prev => [...prev, nodeId]);
      setTopologicalOrder([...result]);
      await sleep(speed);

      // Reduce in-degree of neighbors
      const neighbors = adjList[nodeId] || [];
      for (const neighbor of neighbors) {
        inDegree[neighbor.node] -= 1;
        setVisitingEdges(prev => [...prev, `${nodeId}-${neighbor.node}`]);
        
        if (inDegree[neighbor.node] === 0) {
          queue.push(neighbor.node);
        }
      }
      setQueue([...queue]);
      await sleep(speed / 2);
    }

    setVisitingNodes([]);
    setQueue([]);
    setTraversalPath([...result]);
  };

  const startAlgorithm = async () => {
    if (isRunning) return;

    // Validate graph has nodes
    if (graph.nodes.length === 0) {
      alert('Please add some nodes to the graph first!');
      return;
    }

    // Validate start/end nodes for relevant algorithms
    if ((selectedAlgorithm === 'dfs' || selectedAlgorithm === 'bfs') && !startNode) {
      alert('Please select a start node!');
      return;
    }

    if (selectedAlgorithm === 'dijkstra' && (!startNode || !endNode)) {
      alert('Please select both start and end nodes for Dijkstra\'s algorithm!');
      return;
    }

    setIsRunning(true);
    resetStates();
    operationsRef.current = 0;

    switch (selectedAlgorithm) {
      case 'dfs':
        await dfs(startNode);
        break;
      case 'bfs':
        await bfs(startNode);
        break;
      case 'dijkstra':
        await dijkstra(startNode, endNode);
        break;
      case 'topological':
        await topologicalSort();
        break;
      default:
        await dfs(startNode);
    }

    setIsRunning(false);
  };

  const reset = () => {
    if (isRunning) return;
    if (isCustomMode) {
      resetStates();
    } else {
      loadScenario(selectedScenario);
    }
  };

  const getAlgorithmName = () => {
    const names = {
      dfs: 'Depth-First Search',
      bfs: 'Breadth-First Search',
      dijkstra: "Dijkstra's Shortest Path",
      topological: 'Topological Sort'
    };
    return names[selectedAlgorithm] || 'Depth-First Search';
  };

  const currentScenario = scenarios[selectedScenario];
  const nodeOptions = graph.nodes.map(node => node.id);

  return (
    <main className="px-6 py-10 max-w-7xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-blue-700 mb-4 flex items-center justify-center gap-3">
          <Network className="w-10 h-10" />
          Graph Algorithm Visualizer
        </h1>
        <p className="text-lg text-gray-600 mb-6">
          Interactive graph traversal and pathfinding algorithms - {getAlgorithmName()}
        </p>

        {/* Custom Mode Toggle */}
        <div className="mb-6">
          <button
            onClick={toggleCustomMode}
            disabled={isRunning}
            className={`px-6 py-3 rounded-lg font-semibold transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed ${
              isCustomMode 
                ? 'bg-green-600 text-white hover:bg-green-700' 
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            <Edit3 className="w-5 h-5 inline mr-2" />
            {isCustomMode ? 'Exit Custom Mode' : 'Enter Custom Mode'}
          </button>
        </div>

        {/* Custom Graph Builder */}
        {isCustomMode && (
          <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6 mb-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center justify-center gap-2">
              <Edit3 className="w-5 h-5" />
              Custom Graph Builder
            </h3>
            
            {/* Graph Controls */}
            <div className="flex flex-wrap justify-center gap-4 mb-4">
              <button
                onClick={createEmptyGraph}
                disabled={isRunning}
                className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Clear Graph
              </button>
              
              <button
                onClick={() => setShowNodeForm(true)}
                disabled={isRunning}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Node
              </button>
              
              <button
                onClick={() => setShowEdgeForm(true)}
                disabled={isRunning || graph.nodes.length < 2}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <GitBranch className="w-4 h-4" />
                Add Edge
              </button>
            </div>

            {/* Graph Statistics */}
            <div className="bg-white rounded-lg p-4 mb-4">
              <div className="flex justify-center gap-6 text-sm">
                <div className="text-center">
                  <div className="font-bold text-blue-600 text-lg">{graph.nodes.length}</div>
                  <div className="text-gray-600">Nodes</div>
                </div>
                <div className="text-center">
                  <div className="font-bold text-purple-600 text-lg">{graph.edges.length}</div>
                  <div className="text-gray-600">Edges</div>
                </div>
              </div>
            </div>

            {/* Node Form Modal */}
            {showNodeForm && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 w-96 max-w-full">
                  <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <Plus className="w-5 h-5" />
                    Add New Node
                  </h4>
                  <form onSubmit={handleNodeFormSubmit}>
                    <div className="mb-4">
                      <label className="block text-gray-700 font-semibold mb-2">Node ID:</label>
                      <input
                        type="text" value={newNodeData.id}
                        onChange={(e) => setNewNodeData({...newNodeData, id: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter unique node ID"
                        required
                      />
                    </div>
                    
                   
                      
                    <div className="flex gap-3">
                      <button
                        type="submit"
                        className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 flex items-center justify-center gap-2"
                      >
                        <Check className="w-4 h-4" />
                        Add Node
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowNodeForm(false)}
                        className="flex-1 bg-gray-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-600 flex items-center justify-center gap-2"
                      >
                        <X className="w-4 h-4" />
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Edge Form Modal */}
            {showEdgeForm && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 w-96 max-w-full">
                  <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <GitBranch className="w-5 h-5" />
                    Add New Edge
                  </h4>
                  <form onSubmit={handleEdgeFormSubmit}>
                    <div className="mb-4">
                      <label className="block text-gray-700 font-semibold mb-2">From Node:</label>
                      <select
                        value={newEdgeData.from}
                        onChange={(e) => setNewEdgeData({...newEdgeData, from: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      >
                        <option value="">Select source node</option>
                        {graph.nodes.map(node => (
                          <option key={node.id} value={node.id}>{node.label || node.id}</option>
                        ))}
                      </select>
                    </div>
                    <div className="mb-4">
                      <label className="block text-gray-700 font-semibold mb-2">To Node:</label>
                      <select
                        value={newEdgeData.to}
                        onChange={(e) => setNewEdgeData({...newEdgeData, to: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      >
                        <option value="">Select target node</option>
                        {graph.nodes.map(node => (
                          <option key={node.id} value={node.id}>{node.label || node.id}</option>
                        ))}
                      </select>
                    </div>
                    <div className="mb-4">
                      <label className="block text-gray-700 font-semibold mb-2">Weight:</label>
                      <input
                        type="number"
                        value={newEdgeData.weight}
                        onChange={(e) => setNewEdgeData({...newEdgeData, weight: parseInt(e.target.value)})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        min="1"
                        required
                      />
                    </div>
                    <div className="flex gap-3">
                      <button
                        type="submit"
                        className="flex-1 bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-700 flex items-center justify-center gap-2"
                      >
                        <Check className="w-4 h-4" />
                        Add Edge
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowEdgeForm(false)}
                        className="flex-1 bg-gray-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-600 flex items-center justify-center gap-2"
                      >
                        <X className="w-4 h-4" />
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Node/Edge Management */}
            {graph.nodes.length > 0 && (
              <div className="bg-white rounded-lg p-4">
                <h4 className="font-bold text-gray-800 mb-3">Current Graph Elements</h4>
                
                {/* Nodes List */}
                <div className="mb-4">
                  <h5 className="font-semibold text-gray-700 mb-2">Nodes:</h5>
                  <div className="flex flex-wrap gap-2">
                    {graph.nodes.map(node => (
                      <div key={node.id} className="bg-blue-100 px-3 py-1 rounded-lg flex items-center gap-2">
                        <span className="text-sm font-medium">{node.label || node.id}</span>
                        <button
                          onClick={() => removeNode(node.id)}
                          disabled={isRunning}
                          className="text-red-600 hover:text-red-800 disabled:opacity-50"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Edges List */}
                {graph.edges.length > 0 && (
                  <div>
                    <h5 className="font-semibold text-gray-700 mb-2">Edges:</h5>
                    <div className="flex flex-wrap gap-2">
                      {graph.edges.map((edge, index) => (
                        <div key={index} className="bg-purple-100 px-3 py-1 rounded-lg flex items-center gap-2">
                          <span className="text-sm font-medium">
                            {edge.from} → {edge.to} ({edge.weight})
                          </span>
                          <button
                            onClick={() => removeEdge(edge.from, edge.to)}
                            disabled={isRunning}
                            className="text-red-600 hover:text-red-800 disabled:opacity-50"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Scenario Selection */}
        {!isCustomMode && (
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 mb-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center justify-center gap-2">
              <Shuffle className="w-5 h-5" />
              Choose Graph Scenario
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {Object.entries(scenarios).filter(([key]) => key !== 'custom').map(([key, scenario]) => (
                <button
                  key={key}
                  onClick={() => loadScenario(key)}
                  disabled={isRunning}
                  className={`p-4 rounded-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed ${
                    selectedScenario === key 
                      ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg' 
                      : 'bg-white hover:bg-gray-50 text-gray-700 border-2 border-gray-200'
                  }`}
                >
                  <div className="text-2xl mb-2">{scenario.icon}</div>
                  <div className="font-semibold text-sm">{scenario.title}</div>
                </button>
              ))}
            </div>
            <p className="text-center text-gray-600 mt-4 italic">
              {currentScenario.description} - {currentScenario.context}
            </p>
          </div>
        )}

        {/* Algorithm Selection */}
        <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center justify-center gap-2">
            <Route className="w-5 h-5" />
            Algorithm Selection
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            {[
              { key: 'dfs', name: 'Depth-First Search', icon: '🌊', description: 'Explore as far as possible' },
              { key: 'bfs', name: 'Breadth-First Search', icon: '📡', description: 'Explore level by level' },
              { key: 'dijkstra', name: 'Dijkstra\'s Algorithm', icon: '🎯', description: 'Find shortest path' },
              { key: 'topological', name: 'Topological Sort', icon: '📋', description: 'Order dependencies' }
            ].map(algo => (
              <button
                key={algo.key}
                onClick={() => setSelectedAlgorithm(algo.key)}
                disabled={isRunning}
                className={`p-4 rounded-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed text-center ${
                  selectedAlgorithm === algo.key 
                    ? 'bg-gradient-to-br from-green-500 to-blue-600 text-white shadow-lg' 
                    : 'bg-white hover:bg-gray-50 text-gray-700 border-2 border-gray-200'
                }`}
              >
                <div className="text-2xl mb-2">{algo.icon}</div>
                <div className="font-semibold text-sm mb-1">{algo.name}</div>
                <div className="text-xs opacity-80">{algo.description}</div>
              </button>
            ))}
          </div>

          {/* Node Selection for Algorithms */}
          {graph.nodes.length > 0 && (
            <div className="flex flex-wrap justify-center gap-4 mb-4">
              {(selectedAlgorithm === 'dfs' || selectedAlgorithm === 'bfs' || selectedAlgorithm === 'dijkstra') && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-green-600" />
                  <label className="font-semibold text-gray-700">Start Node:</label>
                  <select
                    value={startNode}
                    onChange={(e) => setStartNode(e.target.value)}
                    disabled={isRunning}
                    className="px-3 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                  >
                    <option value="">Select Start</option>
                    {nodeOptions.map(nodeId => (
                      <option key={nodeId} value={nodeId}>
                        {graph.nodes.find(n => n.id === nodeId)?.label || nodeId}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {selectedAlgorithm === 'dijkstra' && (
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-red-600" />
                  <label className="font-semibold text-gray-700">End Node:</label>
                  <select
                    value={endNode}
                    onChange={(e) => setEndNode(e.target.value)}
                    disabled={isRunning}
                    className="px-3 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                  >
                    <option value="">Select End</option>
                    {nodeOptions.map(nodeId => (
                      <option key={nodeId} value={nodeId}>
                        {graph.nodes.find(n => n.id === nodeId)?.label || nodeId}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* Speed Control */}
          <div className="flex items-center justify-center gap-4">
            <Clock className="w-4 h-4 text-gray-600" />
            <label className="font-semibold text-gray-700">Animation Speed:</label>
            <input
              type="range"
              min="200"
              max="2000"
              step="200"
              value={speed}
              onChange={(e) => setSpeed(parseInt(e.target.value))}
              disabled={isRunning}
              className="w-32"
            />
            <span className="text-sm text-gray-600">{speed}ms</span>
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex flex-wrap justify-center gap-4 mb-6">
          <button
            onClick={startAlgorithm}
            disabled={isRunning || graph.nodes.length === 0}
            className="px-8 py-3 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 flex items-center gap-2"
          >
            <Play className="w-5 h-5" />
            {isRunning ? 'Running...' : 'Start Algorithm'}
          </button>

          <button
            onClick={reset}
            disabled={isRunning}
            className="px-6 py-3 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 flex items-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            Reset
          </button>
        </div>
      </div>

      {/* Graph Canvas */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <GraphCanvas
          graph={graph}
          visitingNodes={visitingNodes}
          visitedNodes={visitedNodes}
          visitingEdges={visitingEdges}
          visitedEdges={visitedEdges}
          currentNode={currentNode}
          pathHighlight={pathHighlight}
          distances={distances}
          showWeights={selectedAlgorithm === 'dijkstra' || selectedScenario === 'city' || selectedScenario === 'weighted'}
        />
      </div>

      {/* Algorithm Status Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Traversal Information */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-xl p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Algorithm Status
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Current Algorithm:</span>
              <span className="font-semibold text-blue-600">{getAlgorithmName()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Operations Count:</span>
              <span className="font-bold text-green-600">{operationsRef.current}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Nodes Visited:</span>
              <span className="font-bold text-purple-600">{visitedNodes.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Current Node:</span>
              <span className="font-bold text-red-600">{currentNode || 'None'}</span>
            </div>
          </div>
        </div>

        {/* Data Structures */}
        <div className="bg-gradient-to-br from-green-50 to-teal-100 rounded-xl p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Data Structures
          </h3>
          <div className="space-y-3">
            {selectedAlgorithm === 'dfs' && (
              <div>
                <span className="text-gray-600 block mb-1">Stack:</span>
                <div className="bg-white rounded-lg p-2 min-h-[30px] border">
                  {stack.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {stack.map((node, index) => (
                        <span key={index} className="bg-orange-200 px-2 py-1 rounded text-sm">
                          {node}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-gray-400 text-sm">Empty</span>
                  )}
                </div>
              </div>
            )}

            {(selectedAlgorithm === 'bfs' || selectedAlgorithm === 'topological') && (
              <div>
                <span className="text-gray-600 block mb-1">Queue:</span>
                <div className="bg-white rounded-lg p-2 min-h-[30px] border">
                  {queue.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {queue.map((node, index) => (
                        <span key={index} className="bg-blue-200 px-2 py-1 rounded text-sm">
                          {node}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-gray-400 text-sm">Empty</span>
                  )}
                </div>
              </div>
            )}

            {selectedAlgorithm === 'dijkstra' && Object.keys(distances).length > 0 && (
              <div>
                <span className="text-gray-600 block mb-1">Distances:</span>
                <div className="bg-white rounded-lg p-2 border">
                  <div className="grid grid-cols-2 gap-1 text-sm">
                    {Object.entries(distances).map(([node, distance]) => (
                      <div key={node} className="flex justify-between">
                        <span>{node}:</span>
                        <span className="font-bold text-blue-600">
                          {distance === Infinity ? '∞' : distance}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="bg-gradient-to-br from-purple-50 to-pink-100 rounded-xl p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Trophy className="w-5 h-5" />
            Results
          </h3>
          <div className="space-y-3">
            {traversalPath.length > 0 && (
              <div>
                <span className="text-gray-600 block mb-1">
                  {selectedAlgorithm === 'dijkstra' ? 'Shortest Path:' : 
                   selectedAlgorithm === 'topological' ? 'Topological Order:' : 'Traversal Path:'}
                </span>
                <div className="bg-white rounded-lg p-2 border">
                  <div className="flex flex-wrap gap-1">
                    {traversalPath.map((node, index) => (
                      <span key={index} className="flex items-center">
                        <span className="bg-green-200 px-2 py-1 rounded text-sm font-medium">
                          {node}
                        </span>
                        {index < traversalPath.length - 1 && (
                          <span className="mx-1 text-gray-400">→</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {selectedAlgorithm === 'dijkstra' && pathHighlight.length > 0 && endNode && (
              <div>
                <span className="text-gray-600 block mb-1">Path Distance:</span>
                <div className="bg-white rounded-lg p-2 border">
                  <span className="font-bold text-green-600 text-lg">
                    {distances[endNode] || 'N/A'}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Learning Resources */}
      <div className="bg-gradient-to-r from-yellow-50 to-orange-100 rounded-xl p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <BookOpen className="w-5 h-5" />
          Understanding {getAlgorithmName()}
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">How it works:</h4>
            <div className="text-gray-600">
              {selectedAlgorithm === 'dfs' && (
                <p>DFS explores as far as possible along each branch before backtracking. It uses a stack (LIFO) to keep track of vertices to visit next.</p>
              )}
              {selectedAlgorithm === 'bfs' && (
                <p>BFS explores all neighbors at the current depth before moving to vertices at the next depth level. It uses a queue (FIFO) structure.</p>
              )}
              {selectedAlgorithm === 'dijkstra' && (
                <p>Dijkstra's algorithm finds the shortest path between nodes by maintaining distances and always selecting the unvisited node with minimum distance.</p>
              )}
              {selectedAlgorithm === 'topological' && (
                <p>Topological sort arranges vertices in a linear order such that for every directed edge (u,v), vertex u comes before v. Uses Kahn's algorithm.</p>
              )}
            </div>
          </div>
          
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">Use Cases:</h4>
            <div className="text-gray-600 text-sm">
              {selectedAlgorithm === 'dfs' && (
                <ul className="list-disc list-inside space-y-1">
                  <li>Finding connected components</li>
                  <li>Detecting cycles in graphs</li>
                  <li>Maze solving and pathfinding</li>
                  <li>Topological sorting</li>
                </ul>
              )}
              {selectedAlgorithm === 'bfs' && (
                <ul className="list-disc list-inside space-y-1">
                  <li>Finding shortest path (unweighted)</li>
                  <li>Level-order tree traversal</li>
                  <li>Social network analysis</li>
                  <li>Web crawling</li>
                </ul>
              )}
              {selectedAlgorithm === 'dijkstra' && (
                <ul className="list-disc list-inside space-y-1">
                  <li>GPS navigation systems</li>
                  <li>Network routing protocols</li>
                  <li>Flight connection systems</li>
                  <li>Social network analysis</li>
                </ul>
              )}
              {selectedAlgorithm === 'topological' && (
                <ul className="list-disc list-inside space-y-1">
                  <li>Task scheduling</li>
                  <li>Build systems</li>
                  <li>Course prerequisite ordering</li>
                  <li>Dependency resolution</li>
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}