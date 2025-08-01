import { useEffect, useRef } from 'react';

export default function TreeCanvas({ 
  tree, 
  visiting = [], 
  visited = [], 
  currentNode = null, 
  pathHighlight = [] 
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  // Calculate tree dimensions and positions
  const calculateTreeLayout = (node, x = 0, y = 0, level = 0, positions = new Map()) => {
    if (!node) return { width: 0, height: 0 };

    const nodeRadius = 25;
    const levelHeight = 80;
    const baseSpacing = 120;
    
    // Calculate spacing based on tree depth to prevent overlap
    const maxDepth = getTreeDepth(tree);
    const spacing = Math.max(baseSpacing, (maxDepth * 30));
    const adjustedSpacing = spacing / Math.pow(1.3, level);

    // Store position for this node
    const nodeId = `${node.value}`;
    positions.set(nodeId, { x, y, level, value: node.value });

    let leftWidth = 0, rightWidth = 0;
    let leftHeight = 0, rightHeight = 0;

    // Calculate positions for children
    if (node.left) {
      const leftX = x - adjustedSpacing;
      const leftY = y + levelHeight;
      const leftLayout = calculateTreeLayout(node.left, leftX, leftY, level + 1, positions);
      leftWidth = Math.abs(leftX - x) + leftLayout.width;
      leftHeight = leftLayout.height;
    }

    if (node.right) {
      const rightX = x + adjustedSpacing;
      const rightY = y + levelHeight;
      const rightLayout = calculateTreeLayout(node.right, rightX, rightY, level + 1, positions);
      rightWidth = Math.abs(rightX - x) + rightLayout.width;
      rightHeight = rightLayout.height;
    }

    const totalWidth = Math.max(leftWidth + rightWidth, nodeRadius * 2);
    const totalHeight = Math.max(leftHeight, rightHeight) + levelHeight;

    return { width: totalWidth, height: totalHeight, positions };
  };

  const getTreeDepth = (node) => {
    if (!node) return 0;
    return 1 + Math.max(getTreeDepth(node.left), getTreeDepth(node.right));
  };

  const drawTree = () => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !tree || !container) return;

    const ctx = canvas.getContext('2d');
    const containerRect = container.getBoundingClientRect();
    
    // Set canvas size
    canvas.width = containerRect.width;
    canvas.height = Math.max(400, getTreeDepth(tree) * 80 + 100);
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Calculate tree layout
    const startX = canvas.width / 2;
    const startY = 50;
    const { positions } = calculateTreeLayout(tree, startX, startY);
    
    // Draw connections first (so they appear behind nodes)
    drawConnections(ctx, tree, positions);
    
    // Draw nodes
    drawNodes(ctx, positions);
  };

  const drawConnections = (ctx, node, positions, parentPos = null) => {
    if (!node) return;

    const nodeId = `${node.value}`;
    const nodePos = positions.get(nodeId);
    
    if (parentPos && nodePos) {
      // Draw line from parent to current node
      ctx.beginPath();
      ctx.moveTo(parentPos.x, parentPos.y);
      ctx.lineTo(nodePos.x, nodePos.y);
      ctx.strokeStyle = '#94a3b8'; // slate-400
      ctx.lineWidth = 2;
      ctx.stroke();
      
      // Add subtle shadow to connections
      ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
      ctx.shadowBlur = 2;
      ctx.shadowOffsetY = 1;
    }

    // Recursively draw connections for children
    if (node.left) {
      drawConnections(ctx, node.left, positions, nodePos);
    }
    if (node.right) {
      drawConnections(ctx, node.right, positions, nodePos);
    }
  };

  const drawNodes = (ctx, positions) => {
    positions.forEach((pos, nodeId) => {
      const { x, y, value } = pos;
      const radius = 25;
      
      // Determine node state and color
      let fillColor = '#f1f5f9'; // slate-100 - default
      let borderColor = '#94a3b8'; // slate-400 - default
      let textColor = '#1e293b'; // slate-800
      let borderWidth = 2;
      
      // Check node states in priority order
      if (pathHighlight.includes(nodeId)) {
        fillColor = '#c084fc'; // purple-400
        borderColor = '#9333ea'; // purple-600
        textColor = 'white';
        borderWidth = 3;
      } else if (visiting.includes(nodeId)) {
        fillColor = '#fbbf24'; // yellow-400
        borderColor = '#d97706'; // yellow-600
        textColor = '#1e293b';
        borderWidth = 3;
      } else if (visited.includes(nodeId)) {
        fillColor = '#4ade80'; // green-400
        borderColor = '#16a34a'; // green-600
        textColor = 'white';
        borderWidth = 2;
      }

      // Add glow effect for current node
      if (currentNode === nodeId) {
        ctx.shadowColor = borderColor;
        ctx.shadowBlur = 15;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
      } else {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetY = 2;
      }

      // Draw node circle
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 2 * Math.PI);
      ctx.fillStyle = fillColor;
      ctx.fill();
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = borderWidth;
      ctx.stroke();

      // Reset shadow for text
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;

      // Draw node value
      ctx.fillStyle = textColor;
      ctx.font = 'bold 14px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // Handle both numeric and string values
      const displayValue = String(value).length > 8 
        ? String(value).substring(0, 6) + '...' 
        : String(value);
      
      ctx.fillText(displayValue, x, y);

      // Add subtle animation effect for visiting nodes
      if (visiting.includes(nodeId)) {
        const time = Date.now();
        const pulse = Math.sin(time * 0.01) * 0.1 + 0.9;
        ctx.globalAlpha = pulse;
        
        ctx.beginPath();
        ctx.arc(x, y, radius + 5, 0, 2 * Math.PI);
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 1;
        ctx.stroke();
        
        ctx.globalAlpha = 1;
      }
    });
  };

  // Redraw when props change
  useEffect(() => {
    drawTree();
  }, [tree, visiting, visited, currentNode, pathHighlight]);

  // Redraw on window resize
  useEffect(() => {
    const handleResize = () => {
      setTimeout(drawTree, 100); // Small delay to ensure container has updated
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Animation loop for visiting nodes
  useEffect(() => {
    let animationId;
    
    if (visiting.length > 0) {
      const animate = () => {
        drawTree();
        animationId = requestAnimationFrame(animate);
      };
      animationId = requestAnimationFrame(animate);
    }
    
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [visiting]);

  return (
    <div 
      ref={containerRef}
      className="w-full h-full min-h-[400px] border border-gray-200 rounded-lg overflow-hidden bg-gradient-to-br from-slate-50 to-blue-50"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ 
          display: 'block',
          cursor: 'default'
        }}
      />
      
      {/* Tree info overlay */}
      {tree && (
        <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 text-xs">
          <div className="text-gray-600">
            <div>Depth: <span className="font-semibold">{getTreeDepth(tree)}</span></div>
            <div>Nodes: <span className="font-semibold">{countNodes(tree)}</span></div>
          </div>
        </div>
      )}
    </div>
  );
}

// Helper function to count total nodes
function countNodes(node) {
  if (!node) return 0;
  return 1 + countNodes(node.left) + countNodes(node.right);
}