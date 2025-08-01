import { useEffect, useRef, useState, useCallback } from 'react';

export default function GraphCanvas({
  graph,
  visitingNodes,
  visitedNodes,
  visitingEdges,
  visitedEdges,
  currentNode,
  pathHighlight,
  distances,
  selectedAlgorithm,
  scenarioKey,
  // New props for enhanced functionality
  onNodeAdd,
  onNodeRemove,
  onEdgeAdd,
  onEdgeRemove,
  onNodeClick,
  onEdgeClick,
  isBuilding = false,
  buildMode = 'nodes', // 'nodes' or 'edges'
  queueStack = [], // For queue/stack visualization
  showDistances = true,
  showQueue = true,
  readOnly = false
}) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const [selectedNodes, setSelectedNodes] = useState([]);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [hoveredEdge, setHoveredEdge] = useState(null);
  const [draggedNode, setDraggedNode] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  

  // Enhanced scenario styles with more visual states
  const scenarioStyles = {
    social: { 
      node: '#f87171', 
      edge: '#fca5a5',
      visiting: '#dc2626',
      visited: '#991b1b',
      path: '#10b981',
      queue: '#fbbf24'
    },
    city: { 
      node: '#60a5fa', 
      edge: '#93c5fd',
      visiting: '#2563eb',
      visited: '#1d4ed8',
      path: '#10b981',
      queue: '#f59e0b'
    },
    workflow: { 
      node: '#facc15', 
      edge: '#fde68a',
      visiting: '#d97706',
      visited: '#92400e',
      path: '#10b981',
      queue: '#8b5cf6'
    },
    maze: { 
      node: '#34d399', 
      edge: '#6ee7b7',
      visiting: '#059669',
      visited: '#047857',
      path: '#3b82f6',
      queue: '#f59e0b'
    },
    weighted: { 
      node: '#a78bfa', 
      edge: '#d8b4fe',
      visiting: '#7c3aed',
      visited: '#5b21b6',
      path: '#10b981',
      queue: '#f59e0b'
    },
    tree: { 
      node: '#4ade80', 
      edge: '#86efac',
      visiting: '#16a34a',
      visited: '#15803d',
      path: '#3b82f6',
      queue: '#f59e0b'
    },
    default: { 
      node: '#E5E7EB', 
      edge: '#9CA3AF',
      visiting: '#6b7280',
      visited: '#374151',
      path: '#10b981',
      queue: '#fbbf24'
    }
  };

  const style = scenarioStyles[scenarioKey] || scenarioStyles.default;

  // Get node at position
  const getNodeAtPosition = useCallback((x, y) => {
    return graph.nodes.find(node => {
      const distance = Math.sqrt((x - node.x) ** 2 + (y - node.y) ** 2);
      return distance <= 25;
    });
  }, [graph.nodes]);

  // Get edge at position
  const getEdgeAtPosition = useCallback((x, y) => {
    const tolerance = 5;
    return graph.edges.find(edge => {
      const fromNode = graph.nodes.find(n => n.id === edge.from);
      const toNode = graph.nodes.find(n => n.id === edge.to);
      if (!fromNode || !toNode) return false;

      // Calculate distance from point to line segment
      const A = x - fromNode.x;
      const B = y - fromNode.y;
      const C = toNode.x - fromNode.x;
      const D = toNode.y - fromNode.y;

      const dot = A * C + B * D;
      const lenSq = C * C + D * D;
      
      if (lenSq === 0) return false;
      
      const param = dot / lenSq;
      let xx, yy;

      if (param < 0) {
        xx = fromNode.x;
        yy = fromNode.y;
      } else if (param > 1) {
        xx = toNode.x;
        yy = toNode.y;
      } else {
        xx = fromNode.x + param * C;
        yy = fromNode.y + param * D;
      }

      const dx = x - xx;
      const dy = y - yy;
      return Math.sqrt(dx * dx + dy * dy) <= tolerance;
    });
  }, [graph.nodes, graph.edges]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    
    // Set canvas size with device pixel ratio for crisp rendering
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    
    const draw = () => {
      // Clear canvas
      ctx.clearRect(0, 0, rect.width, rect.height);

      // Draw grid if building mode
      if (isBuilding) {
        drawGrid(ctx, rect.width, rect.height);
      }

      // Draw edges first (so they appear behind nodes)
      drawEdges(ctx);
      
      // Draw nodes
      drawNodes(ctx);
      
      // Draw labels and distances
      drawLabels(ctx);

      // Draw selection indicators
      drawSelectionIndicators(ctx);

      // Draw hover effects
      drawHoverEffects(ctx);
    };

    const drawGrid = (ctx, width, height) => {
      ctx.save();
      ctx.strokeStyle = '#f3f4f6';
      ctx.lineWidth = 1;
      const gridSize = 20;

      for (let x = 0; x <= width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      for (let y = 0; y <= height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawEdges = (ctx) => {
      graph.edges.forEach(edge => {
        const fromNode = graph.nodes.find(n => n.id === edge.from);
        const toNode = graph.nodes.find(n => n.id === edge.to);
        
        if (!fromNode || !toNode) return;

        const edgeKey = `${edge.from}-${edge.to}`;
        const reverseEdgeKey = `${edge.to}-${edge.from}`;
        
        // Determine edge state
        const isVisiting = visitingEdges.includes(edgeKey) || visitingEdges.includes(reverseEdgeKey);
        const isVisited = visitedEdges.includes(edgeKey) || visitedEdges.includes(reverseEdgeKey);
        const isInPath = pathHighlight.length > 0 && isEdgeInPath(edge, pathHighlight);
        const isHovered = hoveredEdge && (hoveredEdge.from === edge.from && hoveredEdge.to === edge.to);
        
        // Set edge style based on state
        if (isInPath) {
          ctx.strokeStyle = style.path;
          ctx.lineWidth = 4;
        } else if (isVisiting) {
          ctx.strokeStyle = style.visiting;
          ctx.lineWidth = 3;
        } else if (isVisited) {
          ctx.strokeStyle = style.visited;
          ctx.lineWidth = 2;
        } else if (isHovered) {
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 3;
        } else {
          ctx.strokeStyle = style.edge;
          ctx.lineWidth = 1.5;
        }

        // Add shadow for better visibility
        if (isInPath || isVisiting) {
          ctx.save();
          ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
          ctx.shadowBlur = 4;
          ctx.shadowOffsetX = 2;
          ctx.shadowOffsetY = 2;
        }

        // Draw edge line
        ctx.beginPath();
        ctx.moveTo(fromNode.x, fromNode.y);
        ctx.lineTo(toNode.x, toNode.y);
        ctx.stroke();

        if (isInPath || isVisiting) {
          ctx.restore();
        }

        // Draw arrow for directed graphs
        if (selectedAlgorithm === 'topological' || edge.directed) {
          drawArrow(ctx, fromNode, toNode, ctx.strokeStyle);
        }

        // Draw edge weight
        if ((selectedAlgorithm === 'dijkstra' || edge.weight > 1) && edge.weight !== undefined) {
          drawEdgeWeight(ctx, fromNode, toNode, edge.weight);
        }
      });
    };

    const drawArrow = (ctx, fromNode, toNode, color) => {
      const angle = Math.atan2(toNode.y - fromNode.y, toNode.x - fromNode.x);
      const arrowLength = 15;
      const arrowAngle = Math.PI / 6;
      
      // Calculate arrow position (at the edge of the target node)
      const nodeRadius = 25;
      const arrowX = toNode.x - Math.cos(angle) * nodeRadius;
      const arrowY = toNode.y - Math.sin(angle) * nodeRadius;
      
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 2;
      
      // Draw arrowhead
      ctx.beginPath();
      ctx.moveTo(arrowX, arrowY);
      ctx.lineTo(
        arrowX - arrowLength * Math.cos(angle - arrowAngle),
        arrowY - arrowLength * Math.sin(angle - arrowAngle)
      );
      ctx.lineTo(
        arrowX - arrowLength * Math.cos(angle + arrowAngle),
        arrowY - arrowLength * Math.sin(angle + arrowAngle)
      );
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawEdgeWeight = (ctx, fromNode, toNode, weight) => {
      const midX = (fromNode.x + toNode.x) / 2;
      const midY = (fromNode.y + toNode.y) / 2;
      
      // Offset the weight label slightly from the edge
      const angle = Math.atan2(toNode.y - fromNode.y, toNode.x - fromNode.x);
      const offsetX = -Math.sin(angle) * 15;
      const offsetY = Math.cos(angle) * 15;
      
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 1;
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // Draw background circle for weight
      const textWidth = ctx.measureText(weight.toString()).width;
      const padding = 4;
      const radius = Math.max(8, textWidth / 2 + padding);
      
      ctx.beginPath();
      ctx.arc(midX + offsetX, midY + offsetY, radius, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
      
      // Draw weight text
      ctx.fillStyle = '#374151';
      ctx.fillText(weight.toString(), midX + offsetX, midY + offsetY);
      ctx.restore();
    };

    const drawNodes = (ctx) => {
      graph.nodes.forEach(node => {
        const isCurrentlyVisiting = visitingNodes.includes(node.id);
        const isVisited = visitedNodes.includes(node.id);
        const isCurrent = currentNode === node.id;
        const isInPath = pathHighlight.includes(node.id);
        const isSelected = selectedNodes.includes(node.id);
        const isHovered = hoveredNode === node.id;
        const isInQueue = queueStack.includes(node.id);
        
        // Determine node color and style based on state
        let fillColor, strokeColor, strokeWidth;
        
        if (isInPath && (selectedAlgorithm === 'dijkstra' || selectedAlgorithm === 'astar')) {
          fillColor = style.path;
          strokeColor = '#047857';
          strokeWidth = 3;
        } else if (isCurrent || isCurrentlyVisiting) {
          fillColor = style.visiting;
          strokeColor = '#d97706';
          strokeWidth = 3;
        } else if (isVisited) {
          fillColor = style.visited;
          strokeColor = '#1d4ed8';
          strokeWidth = 2;
        } else if (isInQueue && showQueue) {
          fillColor = style.queue;
          strokeColor = '#d97706';
          strokeWidth = 2;
        } else if (isSelected) {
          fillColor = '#fbbf24';
          strokeColor = '#d97706';
          strokeWidth = 3;
        } else if (isHovered) {
          fillColor = '#fef3c7';
          strokeColor = '#d97706';
          strokeWidth = 2;
        } else {
          fillColor = style.node;
          strokeColor = '#6b7280';
          strokeWidth = 2;
        }

        // Add shadow for enhanced nodes
        if (isCurrent || isInPath || isCurrentlyVisiting) {
          ctx.save();
          ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
          ctx.shadowBlur = 8;
          ctx.shadowOffsetX = 3;
          ctx.shadowOffsetY = 3;
        }
        
        // Add pulsing animation for current node
        if (isCurrent) {
          const pulseScale = 1 + 0.1 * Math.sin(Date.now() * 0.01);
          ctx.save();
          ctx.translate(node.x, node.y);
          ctx.scale(pulseScale, pulseScale);
          ctx.translate(-node.x, -node.y);
        }
        
        // Draw node circle
        ctx.beginPath();
        ctx.arc(node.x, node.y, 25, 0, 2 * Math.PI);
        ctx.fillStyle = fillColor;
        ctx.fill();
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth;
        ctx.stroke();
        
        if (isCurrent) {
          ctx.restore();
        }

        if (isCurrent || isInPath || isCurrentlyVisiting) {
          ctx.restore();
        }

        // Draw queue position indicator
        if (isInQueue && showQueue) {
          const queuePos = queueStack.indexOf(node.id);
          if (queuePos !== -1) {
            drawQueueIndicator(ctx, node, queuePos);
          }
        }
      });
    };

    const drawQueueIndicator = (ctx, node, position) => {
      ctx.save();
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.font = 'bold 10px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // Draw small circle for queue position
      const indicatorX = node.x + 20;
      const indicatorY = node.y - 20;
      
      ctx.beginPath();
      ctx.arc(indicatorX, indicatorY, 8, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
      
      // Draw position number
      ctx.fillStyle = '#ffffff';
      ctx.fillText((position + 1).toString(), indicatorX, indicatorY);
      ctx.restore();
    };

    const drawLabels = (ctx) => {
      graph.nodes.forEach(node => {
        ctx.save();
        ctx.fillStyle = '#1F2937';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Draw node label
        ctx.fillText(node.label || node.id, node.x, node.y);
        
        // Draw distance for pathfinding algorithms
        if ((selectedAlgorithm === 'dijkstra' || selectedAlgorithm === 'astar') && 
            distances[node.id] !== undefined && showDistances) {
          const distance = distances[node.id];
          const distanceText = distance === Infinity ? '∞' : distance.toString();
          
          ctx.save();
          
          // Draw background for better readability
          const textWidth = ctx.measureText(distanceText).width;
          const bgWidth = textWidth + 6;
          const bgHeight = 14;
          const bgX = node.x + 25 - bgWidth/2;
          const bgY = node.y - 25 - bgHeight/2;
          
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.strokeStyle = '#dc2626';
          ctx.lineWidth = 1;
          ctx.fillRect(bgX, bgY, bgWidth, bgHeight);
          ctx.strokeRect(bgX, bgY, bgWidth, bgHeight);
          
          // Draw distance text
          ctx.fillStyle = '#dc2626';
          ctx.font = 'bold 10px Arial';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(distanceText, node.x + 25, node.y - 25);
          ctx.restore();
        }
        
        ctx.restore();
      });
    };

    const drawSelectionIndicators = (ctx) => {
      selectedNodes.forEach(nodeId => {
        const node = graph.nodes.find(n => n.id === nodeId);
        if (!node) return;
        
        ctx.save();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 5]);
        
        ctx.beginPath();
        ctx.arc(node.x, node.y, 30, 0, 2 * Math.PI);
        ctx.stroke();
        
        ctx.restore();
      });
    };

    const drawHoverEffects = (ctx) => {
      if (hoveredNode) {
        const node = graph.nodes.find(n => n.id === hoveredNode);
        if (node) {
          ctx.save();
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
          ctx.lineWidth = 2;
          
          ctx.beginPath();
          ctx.arc(node.x, node.y, 28, 0, 2 * Math.PI);
          ctx.stroke();
          
          ctx.restore();
        }
      }
    };

    const isEdgeInPath = (edge, path) => {
      if (path.length < 2) return false;
      
      for (let i = 0; i < path.length - 1; i++) {
        const current = path[i];
        const next = path[i + 1];
        
        if ((edge.from === current && edge.to === next) ||
            (edge.from === next && edge.to === current && selectedAlgorithm !== 'topological')) {
          return true;
        }
      }
      return false;
    };

    // Animation loop for smooth updates
    const animate = () => {
      draw();
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [
    graph,
    visitingNodes,
    visitedNodes,
    visitingEdges,
    visitedEdges,
    currentNode,
    pathHighlight,
    distances,
    selectedAlgorithm,
    scenarioKey,
    selectedNodes,
    hoveredNode,
    hoveredEdge,
    queueStack,
    showDistances,
    showQueue,
    isBuilding,
    style
  ]);

  // Enhanced mouse event handlers
  const handleMouseDown = (event) => {
    if (readOnly) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const node = getNodeAtPosition(x, y);
    
    if (node) {
      if (isBuilding && buildMode === 'nodes') {
        // Building mode - node manipulation
        if (event.shiftKey) {
          // Remove node
          onNodeRemove?.(node.id);
        } else {
          // Start dragging
          setDraggedNode(node.id);
          setIsDragging(false);
        }
      } else if (buildMode === 'edges' && isBuilding) {
        // Edge building mode
        if (selectedNodes.length === 0) {
          setSelectedNodes([node.id]);
        } else if (selectedNodes.length === 1 && selectedNodes[0] !== node.id) {
          // Create edge between selected nodes
          onEdgeAdd?.(selectedNodes[0], node.id);
          setSelectedNodes([]);
        } else {
          setSelectedNodes([node.id]);
        }
      } else {
        // Normal mode - node selection/interaction
        onNodeClick?.(node);
        if (event.ctrlKey || event.metaKey) {
          setSelectedNodes(prev => 
            prev.includes(node.id) 
              ? prev.filter(id => id !== node.id)
              : [...prev, node.id]
          );
        } else {
          setSelectedNodes([node.id]);
        }
      }
    } else {
      // Click on empty space
      if (isBuilding && buildMode === 'nodes') {
        // Add new node
        const nodeId = `node_${Date.now()}`;
        onNodeAdd?.({ id: nodeId, x, y, label: nodeId });
      } else {
        // Check for edge click
        const edge = getEdgeAtPosition(x, y);
        if (edge) {
          if (isBuilding && event.shiftKey) {
            onEdgeRemove?.(edge.from, edge.to);
          } else {
            onEdgeClick?.(edge);
          }
        } else {
          setSelectedNodes([]);
        }
      }
    }
  };

  const handleMouseMove = (event) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Update hover states
    const node = getNodeAtPosition(x, y);
    const edge = getEdgeAtPosition(x, y);
    
    setHoveredNode(node?.id || null);
    setHoveredEdge(edge || null);

    // Handle node dragging
    if (draggedNode && !readOnly) {
      setIsDragging(true);
      // Update node position (you'll need to implement this in your graph state)
      // onNodeMove?.(draggedNode, x, y);
    }
  };

  const handleMouseUp = () => {
    setDraggedNode(null);
    setIsDragging(false);
  };

  const handleKeyDown = useCallback((event) => {
    if (readOnly) return;
    
    if (event.key === 'Delete' && selectedNodes.length > 0) {
      selectedNodes.forEach(nodeId => onNodeRemove?.(nodeId));
      setSelectedNodes([]);
    } else if (event.key === 'Escape') {
      setSelectedNodes([]);
    }
  }, [selectedNodes, onNodeRemove, readOnly]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="relative w-full h-96 bg-white border-2 border-gray-200 rounded-lg overflow-hidden">
      <canvas
        ref={canvasRef}
        className={`w-full h-full ${readOnly ? 'cursor-default' : 'cursor-pointer'}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        style={{ width: '100%', height: '100%' }}
      />
      
      {/* Enhanced overlay instructions */}
      <div className="absolute top-4 left-4 bg-white bg-opacity-95 rounded-lg p-3 text-sm text-gray-600 shadow-lg max-w-xs">
        <div className="font-semibold mb-2 text-gray-800">Graph Visualization</div>
        
        {isBuilding ? (
          <div className="space-y-1">
            <div className="text-blue-600 font-medium">Building Mode</div>
            {buildMode === 'nodes' ? (
              <>
                <div>• Click empty space to add nodes</div>
                <div>• Shift+click nodes to remove</div>
                <div>• Drag nodes to reposition</div>
              </>
            ) : (
              <>
                <div>• Click two nodes to connect</div>
                <div>• Shift+click edges to remove</div>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-1">
            <div>• Nodes show algorithm state</div>
            <div>• Edges highlight connections</div>
            {showQueue && queueStack.length > 0 && (
              <div>• Numbers show queue order</div>
            )}
            {selectedAlgorithm === 'dijkstra' && showDistances && (
              <div>• Red numbers show distances</div>
            )}
            {selectedAlgorithm === 'topological' && (
              <div>• Arrows show dependencies</div>
            )}
          </div>
        )}
      </div>

      {/* Queue/Stack visualization */}
      {showQueue && queueStack.length > 0 && (
        <div className="absolute top-4 right-4 bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm max-w-xs">
          <div className="font-semibold text-amber-800 mb-2">
            {selectedAlgorithm === 'dfs' ? 'Stack' : 'Queue'}
          </div>
          <div className="flex flex-wrap gap-1">
            {queueStack.map((nodeId, index) => (
              <span 
                key={`${nodeId}-${index}`}
                className="bg-amber-200 px-2 py-1 rounded text-xs font-medium"
              >
                {index + 1}: {nodeId}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Current status indicator */}
      {currentNode && (
        <div className="absolute bottom-4 right-4 bg-yellow-100 border border-yellow-300 rounded-lg p-2 text-sm">
          <div className="font-semibold text-yellow-800">
            Processing: <span className="text-yellow-900">{currentNode}</span>
          </div>
        </div>
      )}

      {/* Selection info */}
      {selectedNodes.length > 0 && !isBuilding && (
        <div className="absolute bottom-4 left-4 bg-blue-50 border border-blue-200 rounded-lg p-2 text-sm">
          <div className="font-semibold text-blue-800">
            Selected: {selectedNodes.join(', ')}
          </div>
          <div className="text-xs text-blue-600 mt-1">
            Press Delete to remove
          </div>
        </div>
      )}

      {/* Build mode controls */}
      {isBuilding && !readOnly && (
        <div className="absolute bottom-4 left-4 bg-green-50 border border-green-200 rounded-lg p-2 text-sm">
          <div className="font-semibold text-green-800 mb-1">Build Mode</div>
          <div className="text-xs text-green-600">
            Mode: {buildMode === 'nodes' ? 'Add/Remove Nodes' : 'Connect Nodes'}
          </div>
          <div className="text-xs text-green-600">
            Press Escape to clear selection
          </div>
        </div>
      )}
    </div>
  );
}