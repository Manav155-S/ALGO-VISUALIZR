import { useState, useRef, useEffect } from "react";
import { Play, Pause, RotateCcw, Clock, Trophy, TrendingUp, GitBranch, BookOpen, Users, Zap, ArrowRight, ArrowDown, ArrowDownRight } from 'lucide-react';

// DP Table Component
const DPTable = ({ table, currentCell, processing, completed, arrows, problem, inputs }) => { // Added inputs prop here
  if (!table || table.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
        <p className="text-gray-500 text-center">
          Click "Start Visualization" to see the DP table
        </p>
      </div>
    );
  }

  const getCellColor = (i, j) => {
    const cellKey = `${i}-${j}`;
    if (processing.includes(cellKey)) return 'bg-yellow-300 border-yellow-500';
    if (completed.includes(cellKey)) return 'bg-green-200 border-green-500';
    if (currentCell && currentCell.i === i && currentCell.j === j) return 'bg-blue-300 border-blue-500';
    return 'bg-gray-100 border-gray-300';
  };

  const renderArrows = (i, j) => {
    const cellKey = `${i}-${j}`;
    const cellArrows = arrows[cellKey] || [];
    
    return cellArrows.map((arrow, idx) => {
      const arrowClass = "absolute text-red-500 text-xs";
      switch (arrow) {
        case 'up':
          return <ArrowRight key={idx} className={`${arrowClass} -top-1 left-1/2 transform -translate-x-1/2 rotate-270`} size={12} />;
        case 'left':
          return <ArrowDown key={idx} className={`${arrowClass} top-1/2 -left-1 transform -translate-y-1/2 rotate-90`} size={12} />;
        case 'diagonal':
          return <ArrowDownRight key={idx} className={`${arrowClass} -top-1 -left-1`} size={12} />;
        default:
          return null;
      }
    });
  };

  // Determine header labels based on problem type
  const getHeaderLabels = () => {
    // Ensure inputs are always valid numbers/arrays for Array.from
    const safeInputs = {
      text1: inputs.text1 || '',
      text2: inputs.text2 || '',
      weights: inputs.weights || [],
      values: inputs.values || [],
      capacity: inputs.capacity || 0,
      coins: inputs.coins || [],
      target: inputs.target || 0,
      n: inputs.n || 0
    };

    switch (problem) {
      case 'lcs':
      case 'editDistance':
        return {
          row: safeInputs.text1 ? safeInputs.text1.split('') : [],
          col: safeInputs.text2 ? safeInputs.text2.split('') : []
        };
      case 'knapsack':
        return {
          row: safeInputs.weights,
          col: Array.from({ length: safeInputs.capacity + 1 }, (_, i) => i)
        };
      case 'coinChange':
        return {
          row: safeInputs.coins,
          col: Array.from({ length: safeInputs.target + 1 }, (_, i) => i)
        };
      case 'fibonacci':
        return { row: [], col: Array.from({ length: safeInputs.n + 1 }, (_, i) => i) };
      default:
        return { row: [], col: [] };
    }
  };

  const { row: rowLabels, col: colLabels } = getHeaderLabels();
  const maxCells = 15; // Limit display for large tables
  const displayRows = Math.min(table.length, maxCells);
  const displayCols = table[0] ? Math.min(table[0].length, maxCells) : 0;


  return (
    <div className="overflow-auto max-w-full">
      <div className="inline-block border-2 border-gray-400 bg-white">
        <table className="border-collapse">
          <thead>
            <tr>
              <th className="w-12 h-12 border border-gray-300 bg-purple-100 text-xs font-bold text-purple-800">
                i\j
              </th>
              {Array.from({ length: displayCols }, (_, j) => (
                <th
                  key={j}
                  className="w-16 h-12 border border-gray-300 bg-purple-100 text-xs font-bold text-purple-800 text-center"
                >
                  <div className="flex flex-col items-center">
                    <span className="text-xs text-purple-600">{j}</span>
                    {colLabels[j] !== undefined && (
                      <span className="text-xs font-mono bg-purple-200 px-1 rounded">
                        {colLabels[j]}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: displayRows }, (_, i) => (
              <tr key={i}>
                <td className="w-12 h-12 border border-gray-300 bg-purple-100 text-xs font-bold text-purple-800 text-center">
                  <div className="flex flex-col items-center">
                    <span className="text-xs text-purple-600">{i}</span>
                    {rowLabels[i] !== undefined && (
                      <span className="text-xs font-mono bg-purple-200 px-1 rounded">
                        {rowLabels[i]}
                      </span>
                    )}
                  </div>
                </td>
                {Array.from({ length: displayCols }, (_, j) => (
                  <td
                    key={j}
                    className={`w-16 h-12 border-2 text-center text-sm font-bold transition-all duration-300 ${getCellColor(i, j)}`}
                  >
                    <div className="flex items-center justify-center h-full">
                      {table[i] && table[i][j] !== undefined && table[i][j] !== null && table[i][j] !== '' 
                        ? table[i][j] 
                        : '·'}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {(table.length > maxCells || (table[0] && table[0].length > maxCells)) && (
        <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-700">
            <strong>Note:</strong> Large table detected. Showing first {maxCells}×{maxCells} cells for better visualization.
            Full table: {table.length}×{table[0]?.length || 0}
          </p>
        </div>
      )}
    </div>
  );
};

// Emotion Tracker Component (simplified version)
const EmotionTracker = ({ operations, isRunning }) => {
  const getEmoji = () => {
    if (isRunning) return "🤔";
    if (operations.current > 50) return "🎉";
    if (operations.current > 20) return "😊";
    if (operations.current > 0) return "�";
    return "😐";
  };

  return (
    <div className="bg-white rounded-lg p-4 border-2 border-purple-200 text-center">
      <div className="text-3xl mb-2">{getEmoji()}</div>
      <div className="text-sm text-gray-600">
        Operations: {operations.current}
      </div>
    </div>
  );
};

// Code Snippet Display with Highlighting
const CodeDisplay = ({ problem, currentStep, equation, highlightedLine }) => {
  const codeSnippets = {
    lcs: `function longestCommonSubsequence(text1, text2) {
  const m = text1.length, n = text2.length;
  const dp = Array(m+1).fill().map(() => Array(n+1).fill(0));
  
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (text1[i-1] === text2[j-1]) {
        dp[i][j] = 1 + dp[i-1][j-1]; // Match found
      } else {
        dp[i][j] = Math.max(dp[i-1][j], dp[i][j-1]); // Take maximum
      }
    }
  }
  return dp[m][n];
}`,
    editDistance: `function minDistance(word1, word2) {
  const m = word1.length, n = word2.length;
  const dp = Array(m+1).fill().map(() => Array(n+1).fill(0));
  
  // Initialize base cases
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (word1[i-1] === word2[j-1]) {
        dp[i][j] = dp[i-1][j-1]; // No operation needed
      } else {
        dp[i][j] = 1 + Math.min(
          dp[i-1][j],    // Delete
          dp[i][j-1],    // Insert
          dp[i-1][j-1]   // Replace
        );
      }
    }
  }
  return dp[m][n];
}`,
    knapsack: `function knapsack(weights, values, capacity) {
  const n = weights.length;
  const dp = Array(n+1).fill().map(() => Array(capacity+1).fill(0));
  
  for (let i = 1; i <= n; i++) {
    for (let w = 1; w <= capacity; w++) {
      if (weights[i-1] <= w) {
        dp[i][w] = Math.max(
          values[i-1] + dp[i-1][w-weights[i-1]], // Include item
          dp[i-1][w] // Exclude item
        );
      } else {
        dp[i][w] = dp[i-1][w]; // Can't include item
      }
    }
  }
  return dp[n][capacity];
}`,
    coinChange: `function coinChange(coins, amount) {
  const dp = Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  
  for (let i = 1; i <= amount; i++) {
    for (let coin of coins) {
      if (coin <= i) {
        dp[i] = Math.min(dp[i], 1 + dp[i - coin]);
      }
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
    fibonacci: `function fibonacci(n) {
  if (n <= 1) return n;
  const dp = Array(n + 1).fill(0);
  dp[1] = 1;
  
  for (let i = 2; i <= n; i++) {
    dp[i] = dp[i-1] + dp[i-2];
  }
  return dp[n];
}`
  };

  const currentCode = codeSnippets[problem] || 'Select a problem to see code';
  const lines = currentCode.split('\n');

  return (
    <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-auto max-h-96">
      <div className="mb-2 text-yellow-400 text-xs">Current Step: {currentStep}</div>
      {equation && (
        <div className="mb-2 text-blue-300 bg-blue-900 p-2 rounded">
          <strong>Equation:</strong> {equation}
        </div>
      )}
      <pre className="whitespace-pre-wrap text-xs">
        {lines.map((line, index) => (
          <div
            key={index}
            className={`transition-all duration-300 ${
              highlightedLine === index ? 'bg-yellow-800 text-white scale-105' : 'hover:bg-gray-800'
            }`}
          >
            <span className="inline-block w-6 text-right pr-2 text-gray-600 select-none">
              {index + 1}
            </span>
            {line}
          </div>
        ))}
      </pre>
    </div>
  );
};

export default function DynamicProgramming() {
  const [selectedProblem, setSelectedProblem] = useState('lcs');
  const [input1, setInput1] = useState('ABCDGH');
  const [input2, setInput2] = useState('AEDFHR');
  const [dpTable, setDpTable] = useState([]);
  const [currentCell, setCurrentCell] = useState(null);
  const [processing, setProcessing] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [arrows, setArrows] = useState({});
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState(800);
  const [currentStep, setCurrentStep] = useState('');
  const [equation, setEquation] = useState('');
  const [result, setResult] = useState(null);
  const [stepCount, setStepCount] = useState(0);
  const operationsRef = useRef(0);
  const [highlightedLine, setHighlightedLine] = useState(null); // New state for line highlighting

  // Problem configurations
  const problems = {
    lcs: {
      title: "Longest Common Subsequence",
      icon: "🔤",
      description: "Find the longest subsequence common to both strings",
      inputs: ["Text 1", "Text 2"],
      defaultInputs: ["ABCDGH", "AEDFHR"],
      context: "Used in diff algorithms, DNA sequencing"
    },
    editDistance: {
      title: "Edit Distance (Levenshtein)",
      icon: "✏️",
      description: "Minimum operations to transform one string to another",
      inputs: ["Word 1", "Word 2"],
      defaultInputs: ["horse", "ros"],
      context: "Spell checkers, DNA analysis, plagiarism detection"
    },
    knapsack: {
      title: "0/1 Knapsack",
      icon: "🎒",
      description: "Maximum value with weight constraint",
      inputs: ["Weights (comma-separated)", "Values (comma-separated)", "Capacity"],
      defaultInputs: ["10,20,30", "60,100,120", "50"],
      context: "Resource allocation, portfolio optimization"
    },
    coinChange: {
      title: "Coin Change",
      icon: "🪙",
      description: "Minimum coins to make amount",
      inputs: ["Coins (comma-separated)", "Amount"],
      defaultInputs: ["1,3,4", "6"],
      context: "Currency systems, change-making algorithms"
    },
    fibonacci: {
      title: "Fibonacci Sequence",
      icon: "🌀",
      description: "Calculate nth Fibonacci number",
      inputs: ["N"],
      defaultInputs: ["10"],
      context: "Mathematical sequences, golden ratio"
    }
  };

  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  const initializeTable = () => {
    const problemConfig = problems[selectedProblem];
    let table = [];
    
    switch (selectedProblem) {
      case 'lcs':
      case 'editDistance':
        const rows = input1.length + 1;
        const cols = input2.length + 1;
        table = Array(rows).fill().map(() => Array(cols).fill(null));
        
        // Initialize base cases
        if (selectedProblem === 'editDistance') {
          for (let i = 0; i <= input1.length; i++) table[i][0] = i;
          for (let j = 0; j <= input2.length; j++) table[0][j] = j;
        } else {
          for (let i = 0; i <= input1.length; i++) table[i][0] = 0;
          for (let j = 0; j <= input2.length; j++) table[0][j] = 0;
        }
        break;
        
      case 'knapsack':
        // Ensure weights are parsed safely for table initialization
        const weightsKnapsack = input1.split(',').map(Number).filter(n => !isNaN(n));
        const capacityKnapsack = parseInt(input2) || 0; // Fallback to 0
        table = Array(weightsKnapsack.length + 1).fill().map(() => Array(capacityKnapsack + 1).fill(0));
        break;
        
      case 'coinChange':
        const amountCoinChange = parseInt(input2) || 0; // Fallback to 0
        table = [Array(amountCoinChange + 1).fill(Infinity)];
        table[0][0] = 0;
        break;
        
      case 'fibonacci':
        const nFibonacci = parseInt(input1) || 0; // Fallback to 0
        table = [Array(nFibonacci + 1).fill(null)];
        table[0][0] = 0;
        if (nFibonacci > 0) table[0][1] = 1;
        break;
    }
    
    setDpTable(table);
  };

  const reset = () => {
    if (isRunning) return;
    setCurrentCell(null);
    setProcessing([]);
    setCompleted([]);
    setArrows({});
    setCurrentStep('');
    setEquation('');
    setResult(null);
    setStepCount(0);
    operationsRef.current = 0;
    setHighlightedLine(null); // Reset highlighted line
    initializeTable();
  };

  const solveLCS = async () => {
    const m = input1.length;
    const n = input2.length;
    
    for (let i = 0; i <= m; i++) { // Changed to 0-indexed for initialization
      for (let j = 0; j <= n; j++) { // Changed to 0-indexed for initialization
        const cellKey = `${i}-${j}`;
        setCurrentCell(cellKey);
        setProcessing([cellKey]);
        operationsRef.current += 1;
        setStepCount(prev => prev + 1);

        await sleep(speed);
        
        let newTable = [...dpTable];
        let newArrows = {...arrows};
        
        if (i === 0 || j === 0) {
          newTable[i][j] = 0;
          setHighlightedLine(2); // Line: const dp = Array(m+1)...
          setCurrentStep(`Base case: dp[${i}][${j}] = 0`);
          setEquation(`dp[${i}][${j}] = 0`);
        } else if (input1[i-1] === input2[j-1]) {
          setHighlightedLine(6); // Line: if (text1[i-1] === text2[j-1])
          setCurrentStep(`Match found: '${input1[i-1]}' === '${input2[j-1]}'`);
          await sleep(speed / 2); // Small delay for condition highlight
          setHighlightedLine(7); // Line: dp[i][j] = 1 + dp[i-1][j-1];
          newTable[i][j] = 1 + newTable[i-1][j-1];
          setEquation(`dp[${i}][${j}] = 1 + dp[${i-1}][${j-1}] = ${newTable[i][j]}`);
          newArrows[cellKey] = ['diagonal'];
        } else {
          setHighlightedLine(9); // Line: else {
          setCurrentStep(`Mismatch: '${input1[i-1]}' !== '${input2[j-1]}'`);
          await sleep(speed / 2); // Small delay for condition highlight
          setHighlightedLine(9); // Line: dp[i][j] = Math.max(...)
          const top = newTable[i-1][j];
          const left = newTable[i][j-1];
          newTable[i][j] = Math.max(top, left);
          setEquation(`dp[${i}][${j}] = max(dp[${i-1}][${j}], dp[${i}][${j-1}]) = max(${top}, ${left}) = ${newTable[i][j]}`);
          newArrows[cellKey] = top >= left ? ['up'] : ['left'];
        }
        
        setDpTable(newTable);
        setArrows(newArrows);
        setCompleted(prev => [...prev, cellKey]);
        setProcessing([]);
        
        await sleep(speed / 2);
      }
    }
    
    setResult(dpTable[m][n]);
    setCurrentStep(`LCS Length: ${dpTable[m][n]}`);
    setHighlightedLine(13); // Final return line
  };

  const solveEditDistance = async () => {
    const m = input1.length;
    const n = input2.length;
    
    // Initializing base cases (already done in initializeTable, but highlight here)
    for (let i = 0; i <= m; i++) {
      setHighlightedLine(5); // Line: for (let i = 0; i <= m; i++) dp[i][0] = i;
      setCurrentCell(`${i}-0`);
      setProcessing([`${i}-0`]);
      operationsRef.current += 1;
      setStepCount(prev => prev + 1);
      await sleep(speed / 4);
      setCompleted(prev => [...prev, `${i}-0`]);
    }
    for (let j = 0; j <= n; j++) {
      setHighlightedLine(6); // Line: for (let j = 0; j <= n; j++) dp[0][j] = j;
      setCurrentCell(`0-${j}`);
      setProcessing([`0-${j}`]);
      operationsRef.current += 1;
      setStepCount(prev => prev + 1);
      await sleep(speed / 4);
      setCompleted(prev => [...prev, `0-${j}`]);
    }
    setProcessing([]); // Clear processing after base cases
    await sleep(speed / 2); // Pause after base cases

    for (let i = 1; i <= m; i++) {
      setHighlightedLine(8); // Line: for (let i = 1; i <= m; i++)
      for (let j = 1; j <= n; j++) {
        const cellKey = `${i}-${j}`;
        setCurrentCell(cellKey);
        setProcessing([cellKey]);
        operationsRef.current += 1;
        setStepCount(prev => prev + 1);
        
        await sleep(speed);
        
        let newTable = [...dpTable];
        let newArrows = {...arrows};
        
        if (input1[i-1] === input2[j-1]) {
          setHighlightedLine(10); // Line: if (word1[i-1] === word2[j-1])
          setCurrentStep(`Match found: '${input1[i-1]}' === '${input2[j-1]}'`);
          await sleep(speed / 2);
          setHighlightedLine(11); // Line: dp[i][j] = dp[i-1][j-1];
          newTable[i][j] = newTable[i-1][j-1];
          setEquation(`dp[${i}][${j}] = dp[${i-1}][${j-1}] = ${newTable[i][j]} (no operation)`);
          newArrows[cellKey] = ['diagonal'];
        } else {
          setHighlightedLine(12); // Line: else {
          setCurrentStep(`Mismatch: '${input1[i-1]}' !== '${input2[j-1]}'`);
          await sleep(speed / 2);
          setHighlightedLine(13); // Line: dp[i][j] = 1 + Math.min(...)
          const replace = newTable[i-1][j-1];
          const delete_ = newTable[i-1][j];
          const insert = newTable[i][j-1];
          const minOp = Math.min(replace, delete_, insert);
          newTable[i][j] = 1 + minOp;
          
          setEquation(`dp[${i}][${j}] = 1 + min(${replace}, ${delete_}, ${insert}) = ${newTable[i][j]}`);
          
          if (minOp === replace) newArrows[cellKey] = ['diagonal'];
          else if (minOp === delete_) newArrows[cellKey] = ['up'];
          else newArrows[cellKey] = ['left'];
        }
        
        setDpTable(newTable);
        setArrows(newArrows);
        setCompleted(prev => [...prev, cellKey]);
        setProcessing([]);
        
        await sleep(speed / 2);
      }
    }
    
    setResult(dpTable[m][n]);
    setCurrentStep(`Edit Distance: ${dpTable[m][n]}`);
    setHighlightedLine(21); // Final return line
  };

  const solveKnapsack = async () => {
    const weights = input1.split(',').map(Number).filter(n => !isNaN(n)); // Ensure valid numbers
    const values = input2.split(',').map(Number).filter(n => !isNaN(n)); // Ensure valid numbers
    const capacity = parseInt(input2) || 0; 
    const n = weights.length; 
    const W = capacity; 

    for (let i = 1; i <= n; i++) { 
      setHighlightedLine(4); // Line: for (let i = 1; i <= n; i++)
      for (let w = 1; w <= W; w++) { 
        setHighlightedLine(5); // Line: for (let w = 1; w <= capacity; w++)
        const cellKey = `${i}-${w}`;
        setCurrentCell(cellKey);
        setProcessing([cellKey]);
        operationsRef.current += 1;
        setStepCount(prev => prev + 1);

        await sleep(speed);

        let newTable = [...dpTable];
        
        if (weights[i-1] <= w) { 
          setHighlightedLine(6); // Line: if (weights[i-1] <= w)
          setCurrentStep(`Considering item ${i} (weight: ${weights[i-1]}, value: ${values[i-1]}) for capacity ${w}`);
          await sleep(speed / 2);
          setHighlightedLine(7); // Line: dp[i][w] = Math.max(...)
          const includeItem = values[i-1] + newTable[i-1][w - weights[i-1]];
          const excludeItem = newTable[i-1][w];
          newTable[i][w] = Math.max(includeItem, excludeItem);
          setEquation(`dp[${i}][${w}] = max(include: ${includeItem}, exclude: ${excludeItem}) = ${newTable[i][w]}`);
        } else { 
          setHighlightedLine(11); // Line: else {
          setCurrentStep(`Item ${i} (weight: ${weights[i-1]}) too heavy for capacity ${w}`);
          await sleep(speed / 2);
          setHighlightedLine(12); // Line: dp[i][w] = dp[i-1][w];
          newTable[i][w] = newTable[i-1][w];
          setEquation(`dp[${i}][${w}] = dp[${i-1}][${w}] = ${newTable[i][w]}`);
        }

        setDpTable(newTable);
        setCompleted(prev => [...prev, cellKey]);
        setProcessing([]);
        
        await sleep(speed / 2);
      }
    }
    
    setResult(dpTable[n][W]);
    setCurrentStep(`Max value: ${dpTable[n][W]}`);
    setHighlightedLine(16); // Final return line
  };


  const solveCoinChange = async () => {
    const coins = input1.split(',').map(Number).filter(n => !isNaN(n)); // Ensure valid numbers
    const amount = parseInt(input2) || 0; 
    
    setHighlightedLine(1); // Line: const dp = Array(amount + 1).fill(Infinity);
    await sleep(speed / 2);
    setHighlightedLine(2); // Line: dp[0] = 0;
    await sleep(speed / 2);


    for (let i = 1; i <= amount; i++) {
      setHighlightedLine(4); // Line: for (let i = 1; i <= amount; i++)
      const cellKey = `0-${i}`; 
      setCurrentCell(cellKey);
      setProcessing([cellKey]);
      operationsRef.current += 1;
      setStepCount(prev => prev + 1);
      
      await sleep(speed);
      
      let newTable = [...dpTable]; 
      let minCoins = newTable[0][i]; 
      let currentEquation = `dp[${i}] = dp[${i}]`; 

      for (let coin of coins) {
        setHighlightedLine(5); // Line: for (let coin of coins)
        setCurrentStep(`Checking coin ${coin} for amount ${i}`);
        await sleep(speed / 2);

        if (coin <= i) {
          setHighlightedLine(6); // Line: if (coin <= i)
          await sleep(speed / 2);
          if (newTable[0][i - coin] !== Infinity) {
            const coinsNeeded = 1 + newTable[0][i - coin];
            setCurrentStep(`Try using coin ${coin}: 1 + dp[${i - coin}] = ${coinsNeeded}`);
            if (coinsNeeded < minCoins) {
              minCoins = coinsNeeded;
              currentEquation = `dp[${i}] = min(current, 1 + dp[${i - coin}]) = ${minCoins}`;
              setHighlightedLine(7); // Line: dp[i] = Math.min(...)
            }
          }
        }
        setEquation(currentEquation);
        await sleep(speed / 2);
      }
      
      newTable[0][i] = minCoins;
      setDpTable(newTable);
      setCompleted(prev => [...prev, cellKey]);
      setProcessing([]);
      
      await sleep(speed / 2);
    }
    
    const finalResult = dpTable[0][amount] === Infinity ? -1 : dpTable[0][amount];
    setResult(finalResult);
    setCurrentStep(`Minimum coins: ${finalResult}`);
    setHighlightedLine(11); // Final return line
  };

  const solveFibonacci = async () => {
    const n = parseInt(input1) || 0; 
    
    // Base cases
    setHighlightedLine(1); // Line: if (n <= 1) return n;
    await sleep(speed / 2);
    setHighlightedLine(2); // Line: const dp = Array(n + 1).fill(0);
    await sleep(speed / 2);
    setHighlightedLine(3); // Line: dp[1] = 1;
    await sleep(speed / 2);

    for (let i = 2; i <= n; i++) {
      setHighlightedLine(5); // Line: for (let i = 2; i <= n; i++)
      const cellKey = `0-${i}`;
      setCurrentCell(cellKey);
      setProcessing([cellKey]);
      operationsRef.current += 1;
      setStepCount(prev => prev + 1);
      
      await sleep(speed);
      
      let newTable = [...dpTable];
      newTable[0][i] = newTable[0][i-1] + newTable[0][i-2];
      setEquation(`F(${i}) = F(${i-1}) + F(${i-2}) = ${newTable[0][i-1]} + ${newTable[0][i-2]} = ${newTable[0][i]}`);
      setHighlightedLine(6); // Line: dp[i] = dp[i-1] + dp[i-2];
      setDpTable(newTable);
      setCompleted(prev => [...prev, cellKey]);
      setProcessing([]);
      
      await sleep(speed / 2);
    }
    
    setResult(dpTable[0][n]);
    setCurrentStep(`F(${n}) = ${dpTable[0][n]}`);
    setHighlightedLine(8); // Final return line
  };

  const startVisualization = async () => {
    if (isRunning) return;
    
    setIsRunning(true);
    reset(); // Reset states and table
    
    // Wait for table initialization to complete before starting algorithm
    await new Promise(resolve => setTimeout(resolve, 100));
    
    try {
      switch (selectedProblem) {
        case 'lcs':
          await solveLCS();
          break;
        case 'editDistance':
          await solveEditDistance();
          break;
        case 'knapsack':
          await solveKnapsack();
          break;
        case 'coinChange':
          await solveCoinChange();
          break;
        case 'fibonacci':
          await solveFibonacci();
          break;
        default:
          break;
      }
    } finally {
      setIsRunning(false);
      setHighlightedLine(null); // Clear highlight when done
    }
  };

  const loadProblem = (problemKey) => {
    if (isRunning) return;
    setSelectedProblem(problemKey);
    const problem = problems[problemKey];
    if (problem.defaultInputs[0]) setInput1(problem.defaultInputs[0]);
    if (problem.defaultInputs[1]) setInput2(problem.defaultInputs[1]);
    reset(); // Reset states and table when problem changes
  };

  useEffect(() => {
    initializeTable();
  }, [selectedProblem, input1, input2]);

  const currentProblem = problems[selectedProblem];

  return (
    <main className="px-6 py-10 max-w-7xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-blue-700 mb-4 flex items-center justify-center gap-3">
          🧮
          Dynamic Programming Visualizer
        </h1>
        <p className="text-lg text-gray-600 mb-6">
          Interactive visualization of classic DP algorithms with step-by-step animation
        </p>

        {/* Problem Selection */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center justify-center gap-2">
            <GitBranch className="w-5 h-5" />
            Select DP Problem
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mb-4">
            {Object.entries(problems).map(([key, problem]) => (
              <button
                key={key}
                onClick={() => loadProblem(key)}
                disabled={isRunning}
                className={`p-3 rounded-lg border-2 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed ${
                  selectedProblem === key 
                    ? 'border-blue-500 bg-blue-100 shadow-lg' 
                    : 'border-gray-200 bg-white hover:bg-gray-50'
                }`}
              >
                <div className="text-2xl mb-1">{problem.icon}</div>
                <div className="text-sm font-semibold text-gray-800">{problem.title}</div>
              </button>
            ))}
          </div>
          
          {/* Current Problem Info */}
          <div className="bg-white rounded-lg p-4 border-l-4 border-blue-500">
            <h4 className="font-bold text-gray-800 mb-1">{currentProblem.title}</h4>
            <p className="text-sm text-gray-600 mb-2">{currentProblem.description}</p>
            <p className="text-xs text-blue-600 italic">💡 {currentProblem.context}</p>
          </div>
        </div>

        <div className="bg-gray-100 rounded-lg p-8 mb-6">
          {/* Emotion Tracker */}
          <div className="mb-6 flex justify-center">
            <div className="w-80">
              <EmotionTracker operations={operationsRef} isRunning={isRunning} />
            </div>
          </div>

          {/* Input Controls */}
          <div className="mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
              {currentProblem.inputs.map((inputLabel, index) => (
                <div key={index}>
                  <label className="block text-gray-700 font-semibold mb-2">{inputLabel}:</label>
                  <input
                    type="text"
                    value={index === 0 ? input1 : input2}
                    onChange={(e) => index === 0 ? setInput1(e.target.value) : setInput2(e.target.value)}
                    disabled={isRunning}
                    className="w-full px-3 py-2 border border-gray-300 rounded font-mono disabled:bg-gray-200"
                    placeholder={currentProblem.defaultInputs[index]}
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-center gap-4 mb-4 flex-wrap">
              <button
                onClick={startVisualization}
                disabled={isRunning}
                className="px-4 py-2 bg-blue-600 text-white rounded font-semibold hover:bg-blue-700 disabled:bg-gray-400 transition flex items-center gap-2"
              >
                <Play className="w-4 h-4" />
                {isRunning ? 'Running...' : 'Start Visualization'}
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
              <div className="w-4 h-4 bg-gray-100 border border-gray-300"></div>
              <span>Unprocessed</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-300 border border-blue-500"></div>
              <span>Current</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-300 border border-yellow-500"></div>
              <span>Processing</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-200 border border-green-500"></div>
              <span>Completed</span>
            </div>
          </div>

          {/* DP Table Visualization */}
          <div className="bg-white rounded-lg p-6 mb-6">
            <div className="flex justify-center">
              <DPTable 
                table={dpTable}
                currentCell={currentCell}
                processing={processing}
                completed={completed}
                arrows={arrows}
                problem={selectedProblem}
                // --- START OF CRITICAL CHANGE FOR INPUTS PROP ---
                inputs={{ 
                  text1: input1, 
                  text2: input2, 
                  // Ensure these are always arrays of numbers, filtering out NaNs
                  weights: input1.split(',').map(Number).filter(n => !isNaN(n)), 
                  values: input2.split(',').map(Number).filter(n => !isNaN(n)), 
                  // Ensure these are always numbers, falling back to 0 if NaN
                  capacity: parseInt(input2) || 0, 
                  coins: input1.split(',').map(Number).filter(n => !isNaN(n)), 
                  target: parseInt(input2) || 0, 
                  n: parseInt(input1) || 0 
                }}
                // --- END OF CRITICAL CHANGE FOR INPUTS PROP ---
              />
            </div>
          </div>

          {/* Algorithm Output */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Code Display */}
            <div className="bg-white rounded-lg p-4">
              <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                Algorithm Code
              </h4>
              <CodeDisplay 
                problem={selectedProblem}
                currentStep={currentStep}
                equation={equation}
                highlightedLine={highlightedLine} // Pass the new prop
              />
            </div>

            {/* Stats */}
            <div className="bg-white rounded-lg p-4">
              <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                <Trophy className="w-4 h-4" />
                Algorithm Stats
              </h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Current Step:</span>
                  <span className="font-semibold text-sm">{currentStep || 'Not started'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Operations:</span>
                  <span className="font-semibold">{operationsRef.current}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Cells Filled:</span>
                  <span className="font-semibold">{completed.length}</span>
                </div>
                {result !== null && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Final Result:</span>
                    <span className="font-bold text-blue-600 text-lg">{result}</span>
                  </div>
                )}
                {equation && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                    <div className="text-xs text-gray-600 mb-1">Current Equation:</div>
                    <div className="font-mono text-sm text-blue-800">{equation}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        
        <button
          onClick={() => window.history.back()}
          className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          ← Back to Home
        </button>
      </div>
    </main>
  );
}
