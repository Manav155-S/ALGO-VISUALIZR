import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import EmotionTracker from "./EmotionTracker";
import CodeSmellPanel from "./CodeSmellPanel";
import { BookOpen, Users, Clock, Trophy, TrendingUp, RotateCcw, Play, Edit3, Check, X } from 'lucide-react';

export default function SortingVisualizer() {
  const [array, setArray] = useState([64, 34, 25, 12, 22, 11, 90]);
  const [comparing, setComparing] = useState([]);
  const [swapping, setSwapping] = useState([]);
  const [sorted, setSorted] = useState([]);
  const [pivot, setPivot] = useState(null);
  const [merging, setMerging] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState(500);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('bubble');
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState('default');
  const [displayMode, setDisplayMode] = useState('bars'); // 'bars' or 'cards'
  const [customInput, setCustomInput] = useState('');
  const [customLabels, setCustomLabels] = useState('');
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [inputError, setInputError] = useState('');
  const [sortingResults, setSortingResults] = useState(null);
  const operationsRef = useRef(0); // Keep this temporarily
const [operations, setOperations] = useState(0); // Add this new line

  // Real-world scenarios with meaningful data
  const scenarios = {
    default: {
      title: "Numbers",
      icon: "🔢",
      description: "Classic number sorting",
      data: [64, 34, 25, 12, 22, 11, 90],
      labels: null,
      context: "Understanding basic sorting mechanics",
      unit: ""
    },
    grades: {
      title: "Student Grades",
      icon: "📚",
      description: "Sort student grades from highest to lowest",
      data: [85, 92, 78, 95, 88, 76, 83],
      labels: ["Alice", "Bob", "Carol", "David", "Eve", "Frank", "Grace"],
      context: "Helping teachers rank students for honor roll",
      unit: "%"
    },
    cooking: {
      title: "Cooking Times",
      icon: "🍳",
      description: "Organize recipes by cooking time",
      data: [45, 120, 25, 90, 15, 60, 35],
      labels: ["Pasta", "Roast", "Salad", "Cake", "Toast", "Soup", "Stir-fry"],
      context: "Planning meal prep schedule efficiently",
      unit: "min"
    },
    gaming: {
      title: "Game Scores",
      icon: "🎮",
      description: "Leaderboard ranking by high scores",
      data: [1250, 980, 1450, 760, 1320, 890, 1100],
      labels: ["Player1", "Player2", "Player3", "Player4", "Player5", "Player6", "Player7"],
      context: "Creating competitive leaderboards",
      unit: "pts"
    },
    stock: {
      title: "Stock Prices",
      icon: "📈",
      description: "Sort stocks by price performance",
      data: [150, 280, 95, 45, 320, 75, 210],
      labels: ["AAPL", "MSFT", "GOOGL", "TSLA", "AMZN", "META", "NVDA"],
      context: "Portfolio optimization and analysis",
      unit: "$"
    },
    ages: {
      title: "Employee Ages",
      icon: "👥",
      description: "Sort team members by age",
      data: [28, 35, 22, 41, 29, 38, 25],
      labels: ["John", "Sarah", "Mike", "Lisa", "Tom", "Emma", "Alex"],
      context: "HR analytics and team organization",
      unit: "yrs"
    },
    custom: {
      title: "Custom Data",
      icon: "✏️",
      description: "Your own custom data to sort",
      data: [],
      labels: null,
      context: "Sort your own data values",
      unit: ""
    }
  };

  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
  // FIXED: Consistent operation counting and complexity analysis
const analyzeComplexity = (algorithm, n, operations) => {
  const complexities = {
    bubble: {
      best: n - 1,                    
      average: (n * (n - 1)) / 2,     
      worst: (n * (n - 1)) / 2,       
      name: 'Bubble Sort'
    },
    selection: {
      best: (n * (n - 1)) / 2,        
      average: (n * (n - 1)) / 2,     
      worst: (n * (n - 1)) / 2,       
      name: 'Selection Sort'
    },
    insertion: {
      best: n - 1,                    
      average: (n * (n - 1)) / 4,     
      worst: (n * (n - 1)) / 2,       
      name: 'Insertion Sort'
    },
    merge: {
      best: Math.ceil(n * Math.log2(n)),
      average: Math.ceil(n * Math.log2(n)),
      worst: Math.ceil(n * Math.log2(n)),
      name: 'Merge Sort'
    },
      quick: {
      // FIXED: Quick Sort complexity formulas
      best: Math.ceil(n * Math.log2(n)),              // Balanced partitions: ~34 for n=10
      average: Math.ceil(1.2 * n * Math.log2(n)),     // Reduced factor: ~40 for n=10
      worst: (n * (n - 1)) / 2,                       // Worst partitions: 45 for n=10
      name: 'Quick Sort'
    }
  };
  const complexity = complexities[algorithm];
  const bestCase = Math.ceil(complexity.best);
  const avgCase = Math.ceil(complexity.average);
  const worstCase = Math.ceil(complexity.worst);
  
  // FIXED: Performance detection logic
  let performance = 'Average';
  
  if (bestCase === worstCase) {
    // Algorithms with consistent complexity (Selection, Merge)
    performance = 'Consistent';
  } else {
    // FIXED: Use 15% thresholds for better classification
    const bestThreshold = bestCase + (avgCase - bestCase) * 0.15;
    const worstThreshold = worstCase - (worstCase - avgCase) * 0.15;
    
    if (operations <= bestThreshold) {
      performance = 'Best';
    } else if (operations >= worstThreshold) {
      performance = 'Worst';
    } else {
      performance = 'Average';
    }
  }
  
  // FIXED: Efficiency calculation
  let efficiency;
  if (bestCase === worstCase) {
    // For consistent algorithms, efficiency based on deviation from expected
    const deviation = Math.abs(operations - bestCase) / bestCase;
    efficiency = Math.max(0, Math.round((1 - deviation) * 100));
  } else {
    // FIXED: Standard efficiency calculation
    // Clamp operations to valid range, then calculate efficiency
    const clampedOps = Math.max(bestCase, Math.min(operations, worstCase));
    efficiency = Math.max(0, Math.round(100 - ((clampedOps - bestCase) / (worstCase - bestCase)) * 100));
  }
  
  return {
    algorithm: complexity.name,
    operations,
    bestCase,
    avgCase,
    worstCase,
    performance,
    efficiency
  };
};
// Test with your worst-case scenario
console.log('Testing Quick Sort with [1,2,3,4,5,6,7,8,9,10]:');
console.log('Expected: Worst case performance with low efficiency');
console.log();

// Simulate quick sort operations for sorted array (worst case)
const n = 10;
const worstCaseOperations = (n * (n - 1)) / 2; // 45 operations for n=10
console.log(analyzeComplexity('quick', n, worstCaseOperations));
console.log();

// Test with best case (fewer operations)
const bestCaseOperations = Math.ceil(n * Math.log2(n)); // ~34 operations for n=10
console.log('Best case test:');
console.log(analyzeComplexity('quick', n, bestCaseOperations));
console.log();

// Test edge case with merge sort (same complexity for all cases)
console.log('Merge sort test (same complexity all cases):');
console.log(analyzeComplexity('merge', n, Math.ceil(n * Math.log2(n))));
  const validateCustomInput = (input, labels = '') => {
    if (!input.trim()) {
      return { valid: false, error: 'Please enter some numbers to sort' };
    }

    const numbers = input.split(',').map(str => str.trim()).filter(str => str !== '');
    
    if (numbers.length === 0) {
      return { valid: false, error: 'Please enter valid numbers separated by commas' };
    }

    if (numbers.length > 100) {
      return { valid: false, error: 'Maximum 100 numbers allowed for better visualization' };
    }

    const parsedNumbers = [];
    for (let i = 0; i < numbers.length; i++) {
      const num = parseFloat(numbers[i]);
      if (isNaN(num)) {
        return { valid: false, error: `"${numbers[i]}" is not a valid number` };
      }
      parsedNumbers.push(num);
    }

    let parsedLabels = null;
    if (labels.trim()) {
      parsedLabels = labels.split(',').map(str => str.trim()).filter(str => str !== '');
      if (parsedLabels.length !== parsedNumbers.length) {
        return { 
          valid: false, 
          error: `Number of labels (${parsedLabels.length}) must match number of values (${parsedNumbers.length})` 
        };
      }
    }

    return { valid: true, numbers: parsedNumbers, labels: parsedLabels };
  };

  const applyCustomInput = () => {
    const validation = validateCustomInput(customInput, customLabels);
    
    if (!validation.valid) {
      setInputError(validation.error);
      return;
    }

    setInputError('');
    setArray(validation.numbers);
    setSelectedScenario('custom');
    setIsCustomMode(true);
    setShowCustomInput(false);
    
    // Update custom scenario with new data
    scenarios.custom.data = validation.numbers;
    scenarios.custom.labels = validation.labels;
    
    resetStates();
  };

  const cancelCustomInput = () => {
    setShowCustomInput(false);
    setInputError('');
    setCustomInput('');
    setCustomLabels('');
  };

  const generateRandomArray = () => {
    if (isRunning) return;
    let newArray, newLabels = null;
    
    if (selectedScenario === 'custom' && isCustomMode) {
      // For custom mode, shuffle the current custom data
      newArray = [...array].sort(() => Math.random() - 0.5);
    } else if (selectedScenario === 'default') {
      newArray = Array.from({ length: 8 }, () => Math.floor(Math.random() * 100) + 1);
    } else {
      const scenario = scenarios[selectedScenario];
      newArray = [...scenario.data].sort(() => Math.random() - 0.5); // Shuffle existing data
      newLabels = scenario.labels;
    }
    
    setArray(newArray);
    resetStates();
  };

  const resetStates = () => {
  setComparing([]);
  setSwapping([]);
  setSorted([]);
  setMerging([]);
  setPivot(null);
  // DON'T reset operations here - it should only be reset at the start of each sort
};
const incrementOperations = () => {
  setOperations(prev => prev + 1);
};


  const loadScenario = (scenarioKey) => {
    if (isRunning) return;
    
    if (scenarioKey === 'custom') {
      setShowCustomInput(true);
      return;
    }
    
    setSelectedScenario(scenarioKey);
    setIsCustomMode(false);
    const scenario = scenarios[scenarioKey];
    setArray([...scenario.data]);
    resetStates();
  };

 const bubbleSort = async () => {
  if (isRunning) return;
  
  setIsRunning(true);
  resetStates();
  setOperations(0); // Reset operations at the start
  
  const arr = [...array];
  const n = arr.length;
  let totalOperations = 0; // Local counter as backup
  
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      setComparing([j, j + 1]);
      
      // Increment both local and state counter
      totalOperations++;
      incrementOperations();
      
      await sleep(speed);
      
      if (arr[j] > arr[j + 1]) {
        setSwapping([j, j + 1]);
        await sleep(speed);
        
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        setArray([...arr]);
        swapped = true;
        await sleep(speed);
        
        setSwapping([]);
      }
      
      setComparing([]);
    }
    
    setSorted(prev => [...prev, n - 1 - i]);
    
    if (!swapped) break;
    await sleep(speed);
  }
  
  setSorted(prev => [...prev, 0]);
  
  // Use the local counter for analysis (more reliable)
  const results = analyzeComplexity('bubble', n, totalOperations);
  setSortingResults(results);
  setIsRunning(false);
};
const selectionSort = async () => {
  if (isRunning) return;
  
  setIsRunning(true);
  resetStates();
  setOperations(0);
  
  const arr = [...array];
  const n = arr.length;
  let totalOperations = 0;
  
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    setComparing([i]);
    
    for (let j = i + 1; j < n; j++) {
      setComparing([minIdx, j]);
      
      totalOperations++;
      incrementOperations();
      
      await sleep(speed);
      
      if (arr[j] < arr[minIdx]) {
        minIdx = j;
      }
    }
    
    if (minIdx !== i) {
      setSwapping([i, minIdx]);
      await sleep(speed);
      
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      setArray([...arr]);
      await sleep(speed);
      
      setSwapping([]);
    }
    
    setSorted(prev => [...prev, i]);
    setComparing([]);
    await sleep(speed);
  }
  
  setSorted(prev => [...prev, n - 1]);
  const results = analyzeComplexity('selection', n, totalOperations);
  setSortingResults(results);
  setIsRunning(false);
};

const insertionSort = async () => {
  if (isRunning) return;
  
  setIsRunning(true);
  resetStates();
  setOperations(0);
  
  const arr = [...array];
  const n = arr.length;
  let totalOperations = 0;
  
  setSorted([0]);
  
  for (let i = 1; i < n; i++) {
    let key = arr[i];
    let j = i - 1;
    
    setComparing([i]);
    await sleep(speed);
    
    while (j >= 0) {
      setComparing([j, j + 1]);
      
      totalOperations++;
      incrementOperations();
      
      await sleep(speed);
      
      if (arr[j] <= key) break;
      
      setSwapping([j, j + 1]);
      arr[j + 1] = arr[j];
      setArray([...arr]);
      await sleep(speed);
      
      j--;
      setSwapping([]);
    }
    
    arr[j + 1] = key;
    setArray([...arr]);
    setSorted(prev => [...prev, i]);
    setComparing([]);
    await sleep(speed);
  }
  
  const results = analyzeComplexity('insertion', n, totalOperations);
  setSortingResults(results);
  setIsRunning(false);
};
let globalOperationCount = 0;

 const merge = async (arr, left, mid, right) => {
  const leftArr = arr.slice(left, mid + 1);
  const rightArr = arr.slice(mid + 1, right + 1);
  
  let i = 0, j = 0, k = left;
  
  setMerging(Array.from({ length: right - left + 1 }, (_, idx) => left + idx));
  
  while (i < leftArr.length && j < rightArr.length) {
    setComparing([left + i, mid + 1 + j]);
    
    globalOperationCount++;
    incrementOperations();
    
    await sleep(speed);
    
    if (leftArr[i] <= rightArr[j]) {
      arr[k] = leftArr[i];
      i++;
    } else {
      arr[k] = rightArr[j];
      j++;
    }
    
    setArray([...arr]);
    k++;
    await sleep(speed);
  }
  
  while (i < leftArr.length) {
    arr[k] = leftArr[i];
    setArray([...arr]);
    i++;
    k++;
    await sleep(speed);
  }
  
  while (j < rightArr.length) {
    arr[k] = rightArr[j];
    setArray([...arr]);
    j++;
    k++;
    await sleep(speed);
  }
  
  setMerging([]);
  setComparing([]);
};

const mergeSortRecursive = async (arr, left, right) => {
  if (left < right) {
    const mid = Math.floor((left + right) / 2);
    
    await mergeSortRecursive(arr, left, mid);
    await mergeSortRecursive(arr, mid + 1, right);
    await merge(arr, left, mid, right);
  }
};

const mergeSort = async () => {
  if (isRunning) return;
  
  setIsRunning(true);
  resetStates();
  setOperations(0);
  globalOperationCount = 0; // Reset global counter
  
  const arr = [...array];
  const n = arr.length;
  
  await mergeSortRecursive(arr, 0, n - 1);
  
  setSorted(Array.from({ length: n }, (_, i) => i));
  
  const results = analyzeComplexity('merge', n, globalOperationCount);
  setSortingResults(results);
  setIsRunning(false);
};

// FIXED: Quick Sort with proper operation counting
const partition = async (arr, low, high) => {
  const pivot = arr[high];
  setPivot(high);
  let i = low - 1;
  
  for (let j = low; j < high; j++) {
    setComparing([j, high]);
    
    globalOperationCount++;
    incrementOperations();
    
    await sleep(speed);
    
    if (arr[j] < pivot) {
      i++;
      if (i !== j) {
        setSwapping([i, j]);
        await sleep(speed);
        
        [arr[i], arr[j]] = [arr[j], arr[i]];
        setArray([...arr]);
        await sleep(speed);
        
        setSwapping([]);
      }
    }
  }
  
  setSwapping([i + 1, high]);
  await sleep(speed);
  
  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
  setArray([...arr]);
  await sleep(speed);
  
  setSwapping([]);
  setComparing([]);
  setPivot(null);
  
  return i + 1;
};

const quickSortRecursive = async (arr, low, high) => {
  if (low < high) {
    const pivotIndex = await partition(arr, low, high);
    setSorted(prev => [...prev, pivotIndex]);
    await sleep(speed);
    
    await quickSortRecursive(arr, low, pivotIndex - 1);
    await quickSortRecursive(arr, pivotIndex + 1, high);
  }
};

const quickSort = async () => {
  if (isRunning) return;
  
  setIsRunning(true);
  resetStates();
  setOperations(0);
  globalOperationCount = 0; // Reset global counter
  
  const arr = [...array];
  const n = arr.length;
  
  await quickSortRecursive(arr, 0, n - 1);
  
  setSorted(Array.from({ length: n }, (_, i) => i));
  
  const results = analyzeComplexity('quick', n, globalOperationCount);
  setSortingResults(results);
  setIsRunning(false);
};

// Add this missing quickSort function that calls partition recursively




  const startSorting = () => {
    switch (selectedAlgorithm) {
      case 'bubble':
        bubbleSort();
        break;
      case 'selection':
        selectionSort();
        break;
      case 'insertion':
        insertionSort();
        break;
      case 'merge':
        mergeSort();
        break;
      case 'quick':
        quickSort();
        break;
      default:
        bubbleSort();
    }
  };

  const reset = () => {
    if (isRunning) return;
    if (isCustomMode) {
      setArray([...scenarios.custom.data]);
    } else {
      loadScenario(selectedScenario);
    }
  };

  const getBarColor = (index) => {
    if (pivot === index) return 'bg-purple-500';
    if (merging.includes(index)) return 'bg-orange-500';
    if (swapping.includes(index)) return 'bg-red-500';
    if (comparing.includes(index)) return 'bg-yellow-500';
    if (sorted.includes(index)) return 'bg-green-500';
    return 'bg-blue-500';
  };

  const getCardColor = (index) => {
    if (pivot === index) return 'border-purple-500 bg-purple-100';
    if (merging.includes(index)) return 'border-orange-500 bg-orange-100';
    if (swapping.includes(index)) return 'border-red-500 bg-red-100';
    if (comparing.includes(index)) return 'border-yellow-500 bg-yellow-100';
    if (sorted.includes(index)) return 'border-green-500 bg-green-100';
    return 'border-blue-500 bg-blue-50';
  };

  const getAlgorithmName = () => {
    const names = {
      bubble: 'Bubble Sort',
      selection: 'Selection Sort',
      insertion: 'Insertion Sort',
      merge: 'Merge Sort',
      quick: 'Quick Sort'
    };
    return names[selectedAlgorithm] || 'Bubble Sort';
  };

  const currentScenario = isCustomMode ? scenarios.custom : scenarios[selectedScenario];

  return (
    <main className="px-6 py-10 max-w-7xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-blue-700 mb-4">
          Sorting Visualizer
        </h1>
        <p className="text-lg text-gray-600 mb-6">
          Interactive sorting algorithm visualizations - {getAlgorithmName()}
        </p>

        {/* Custom Input Modal */}
        {showCustomInput && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Edit3 className="w-5 h-5" />
                Enter Custom Data
              </h3>
              
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Numbers to Sort (comma-separated)
                </label>
                <input
                  type="text"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder="e.g., 5, 2, 8, 1, 9, 3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Enter 2-100 numbers separated by commas
                </p>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Labels (optional, comma-separated)
                </label>
                <input
                  type="text"
                  value={customLabels}
                  onChange={(e) => setCustomLabels(e.target.value)}
                  placeholder="e.g., Item1, Item2, Item3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Optional: Labels for each number (must match count)
                </p>
              </div>

              {inputError && (
                <div className="mb-4 p-3 bg-red-100 border border-red-300 rounded-lg">
                  <p className="text-red-700 text-sm">{inputError}</p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={applyCustomInput}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  Apply
                </button>
                <button
                  onClick={cancelCustomInput}
                  className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-400 transition flex items-center justify-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Real-World Data Scenarios */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center justify-center gap-2">
            <BookOpen className="w-5 h-5" />
            Data Scenarios
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3 mb-4">
            {Object.entries(scenarios).map(([key, scenario]) => (
              <button
                key={key}
                onClick={() => loadScenario(key)}
                disabled={isRunning}
                className={`p-3 rounded-lg border-2 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed ${
                  (selectedScenario === key && !isCustomMode) || (key === 'custom' && isCustomMode)
                    ? 'border-blue-500 bg-blue-100 shadow-lg' 
                    : 'border-gray-200 bg-white hover:bg-gray-50'
                }`}
              >
                <div className="text-2xl mb-1">{scenario.icon}</div>
                <div className="text-sm font-semibold text-gray-800">{scenario.title}</div>
              </button>
            ))}
          </div>
          
          {/* Current Scenario Info */}
          <div className="bg-white rounded-lg p-4 border-l-4 border-blue-500">
            <h4 className="font-bold text-gray-800 mb-1">{currentScenario.title}</h4>
            <p className="text-sm text-gray-600 mb-2">{currentScenario.description}</p>
            <p className="text-xs text-blue-600 italic">💡 {currentScenario.context}</p>
            {isCustomMode && (
              <div className="mt-2 p-2 bg-blue-50 rounded">
                <p className="text-xs text-blue-700">
                  <strong>Current data:</strong> [{array.join(', ')}]
                </p>
              </div>
            )}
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
                <option value="bubble">Bubble Sort</option>
                <option value="selection">Selection Sort</option>
                <option value="insertion">Insertion Sort</option>
                <option value="merge">Merge Sort</option>
                <option value="quick">Quick Sort</option>
              </select>
            </div>

            {/* Display Mode Toggle */}
            <div className="mb-4">
              <label className="block text-gray-700 font-semibold mb-2">Display Mode:</label>
              <div className="flex justify-center gap-2">
                <button
                  onClick={() => setDisplayMode('bars')}
                  disabled={isRunning}
                  className={`px-4 py-2 rounded font-semibold transition ${
                    displayMode === 'bars' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  } disabled:opacity-50`}
                >
                  Bar Chart
                </button>
                <button
                  onClick={() => setDisplayMode('cards')}
                  disabled={isRunning}
                  className={`px-4 py-2 rounded font-semibold transition ${
                    displayMode === 'cards' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  } disabled:opacity-50`}
                >
                  Card View
                </button>
              </div>
            </div>

            <div className="flex justify-center gap-4 mb-4 flex-wrap">
              <button
                onClick={startSorting}
                disabled={isRunning}
                className="px-4 py-2 bg-green-600 text-white rounded font-semibold hover:bg-green-700 disabled:bg-gray-400 transition flex items-center gap-2"
              >
                <Play className="w-4 h-4" />
                {isRunning ? 'Sorting...' : `Start ${getAlgorithmName()}`}
              </button>
              <button
                onClick={() => setShowCustomInput(true)}
                disabled={isRunning}
                className="px-4 py-2 bg-indigo-600 text-white rounded font-semibold hover:bg-indigo-700 disabled:bg-gray-400 transition flex items-center gap-2"
              >
                <Edit3 className="w-4 h-4" />
                Custom Input
              </button>
              <button
                onClick={generateRandomArray}
                disabled={isRunning}
                className="px-4 py-2 bg-purple-600 text-white rounded font-semibold hover:bg-purple-700 disabled:bg-gray-400 transition"
              >
                🎲 Shuffle Data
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
                min="100"
                max="1000"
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
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
              <span>Unsorted</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-500 rounded"></div>
              <span>Comparing</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              <span>Swapping</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-orange-500 rounded"></div>
              <span>Merging</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-purple-500 rounded"></div>
              <span>Pivot</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span>Sorted</span>
            </div>
          </div>

          {/* Visualization */}
          {displayMode === 'bars' ? (
            // Bar Chart View
            <div className="flex justify-center items-end gap-2 h-64">
              {array.map((value, index) => (
                <div
                  key={index}
                  className={`${getBarColor(index)} text-white font-bold text-sm flex flex-col justify-end items-center rounded-t transition-colors duration-300`}
                  style={{
                    height: `${(value / Math.max(...array)) * 200 + 40}px`,
                   width: `${Math.max(100, 400 / array.length)}px`
                  }}
                >
                  <div className="px-1 py-1 text-center">
                    <div className="text-xs">{value}{currentScenario.unit}</div>
                    {currentScenario.labels && (
                      <div className="text-xs opacity-80">{currentScenario.labels[index]}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            
            // Card View
            <div className="flex justify-center flex-wrap gap-3 max-w-4xl mx-auto">
              {array.map((value, index) => (
                <div
                  key={index}
                  className={`${getCardColor(index)} border-2 rounded-lg p-4 min-w-20 text-center transition-all duration-300 transform hover:scale-105`}
                >
                  <div className="text-xl font-bold text-gray-800">
                    {value}{currentScenario.unit}
                  </div>
                  {currentScenario.labels && (
                    <div className="text-sm text-gray-600 mt-1">
                      {currentScenario.labels[index]}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Statistics */}
          <div className="mt-6 flex justify-center gap-8 text-sm">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              <span className="text-gray-700">
                <strong>Operations:</strong> {operationsRef.current}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-green-600" />
              <span className="text-gray-700">
                <strong>Array Size:</strong> {array.length}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-600" />
              <span className="text-gray-700">
                <strong>Algorithm:</strong> {getAlgorithmName()}
              </span>
            </div>
          </div>
        </div>

        {/* Sorting Results */}
        {sortingResults && (
          <div className="mt-6 bg-white rounded-lg p-6 border-2 border-gray-200">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Trophy className="w-5 h-5" />
              Sorting Analysis Results
            </h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-700 mb-3">Performance Metrics</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Algorithm:</span>
                    <span className="font-semibold">{sortingResults.algorithm}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Operations:</span>
                    <span className="font-bold text-blue-600">{sortingResults.operations.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Array Size:</span>
                    <span className="font-semibold">{array.length} elements</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Performance:</span>
                    <span className={`font-bold px-2 py-1 rounded text-sm ${
                      sortingResults.performance === 'Best' ? 'bg-green-100 text-green-800' :
                      sortingResults.performance === 'Worst' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {sortingResults.performance} Case
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-700 mb-3">Time Complexity Analysis</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-green-600">Best Case:</span>
                    <span className="font-mono text-sm">{sortingResults.bestCase.toLocaleString()} ops</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-yellow-600">Average Case:</span>
                    <span className="font-mono text-sm">{sortingResults.avgCase.toLocaleString()} ops</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-red-600">Worst Case:</span>
                    <span className="font-mono text-sm">{sortingResults.worstCase.toLocaleString()} ops</span>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-300">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Efficiency:</span>
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              sortingResults.efficiency >= 80 ? 'bg-green-500' :
                              sortingResults.efficiency >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${Math.max(0, sortingResults.efficiency)}%` }}
                          ></div>
                        </div>
                        <span className="font-semibold text-sm">
                          {Math.max(0, sortingResults.efficiency)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-700">
                <strong>Interpretation:</strong> 
                {sortingResults.performance === 'Best' && ' Your input data was already nearly sorted, resulting in optimal performance!'}
                {sortingResults.performance === 'Average' && ' Your input data required typical sorting effort for this algorithm.'}
                {sortingResults.performance === 'Worst' && ' Your input data was in reverse order or required maximum operations for this algorithm.'}
                {' '}The efficiency score compares actual operations to the theoretical range for this algorithm.
              </p>
            </div>
          </div>
        )}

        {/* Algorithm Information */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">About {getAlgorithmName()}</h3>
          {selectedAlgorithm === 'bubble' && (
            <div>
              <p className="text-gray-600 mb-3">
                Bubble Sort repeatedly steps through the list, compares adjacent elements and swaps them if they're in the wrong order. 
                The pass through the list is repeated until the list is sorted.
              </p>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div className="bg-red-50 p-3 rounded">
                  <strong className="text-red-700">Time Complexity:</strong>
                  <div>Best: O(n)</div>
                  <div>Average: O(n²)</div>
                  <div>Worst: O(n²)</div>
                </div>
                <div className="bg-blue-50 p-3 rounded">
                  <strong className="text-blue-700">Space Complexity:</strong>
                  <div>O(1) - In-place</div>
                </div>
                <div className="bg-green-50 p-3 rounded">
                  <strong className="text-green-700">Properties:</strong>
                  <div>• Stable</div>
                  <div>• In-place</div>
                  <div>• Simple to implement</div>
                </div>
              </div>
            </div>
          )}
          
          {selectedAlgorithm === 'selection' && (
            <div>
              <p className="text-gray-600 mb-3">
                Selection Sort finds the minimum element in the unsorted portion and places it at the beginning. 
                This process is repeated for the remaining unsorted portion.
              </p>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div className="bg-red-50 p-3 rounded">
                  <strong className="text-red-700">Time Complexity:</strong>
                  <div>Best: O(n²)</div>
                  <div>Average: O(n²)</div>
                  <div>Worst: O(n²)</div>
                </div>
                <div className="bg-blue-50 p-3 rounded">
                  <strong className="text-blue-700">Space Complexity:</strong>
                  <div>O(1) - In-place</div>
                </div>
                <div className="bg-green-50 p-3 rounded">
                  <strong className="text-green-700">Properties:</strong>
                  <div>• Not stable</div>
                  <div>• In-place</div>
                  <div>• Fewer swaps than bubble sort</div>
                </div>
              </div>
            </div>
          )}

          {selectedAlgorithm === 'insertion' && (
            <div>
              <p className="text-gray-600 mb-3">
                Insertion Sort builds the sorted array one element at a time by repeatedly taking an element 
                from the unsorted portion and inserting it into its correct position in the sorted portion.
              </p>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div className="bg-red-50 p-3 rounded">
                  <strong className="text-red-700">Time Complexity:</strong>
                  <div>Best: O(n)</div>
                  <div>Average: O(n²)</div>
                  <div>Worst: O(n²)</div>
                </div>
                <div className="bg-blue-50 p-3 rounded">
                  <strong className="text-blue-700">Space Complexity:</strong>
                  <div>O(1) - In-place</div>
                </div>
                <div className="bg-green-50 p-3 rounded">
                  <strong className="text-green-700">Properties:</strong>
                  <div>• Stable</div>
                  <div>• In-place</div>
                  <div>• Efficient for small datasets</div>
                </div>
              </div>
            </div>
          )}

          {selectedAlgorithm === 'merge' && (
            <div>
              <p className="text-gray-600 mb-3">
                Merge Sort uses a divide-and-conquer approach. It divides the array into two halves, 
                recursively sorts them, and then merges the sorted halves back together.
              </p>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div className="bg-red-50 p-3 rounded">
                  <strong className="text-red-700">Time Complexity:</strong>
                  <div>Best: O(n log n)</div>
                  <div>Average: O(n log n)</div>
                  <div>Worst: O(n log n)</div>
                </div>
                <div className="bg-blue-50 p-3 rounded">
                  <strong className="text-blue-700">Space Complexity:</strong>
                  <div>O(n) - Not in-place</div>
                </div>
                <div className="bg-green-50 p-3 rounded">
                  <strong className="text-green-700">Properties:</strong>
                  <div>• Stable</div>
                  <div>• Consistent performance</div>
                  <div>• Good for large datasets</div>
                </div>
              </div>
            </div>
          )}

          {selectedAlgorithm === 'quick' && (
            <div>
              <p className="text-gray-600 mb-3">
                Quick Sort picks a 'pivot' element and partitions the array so that elements smaller than the pivot 
                come before it, and elements greater come after it. It then recursively sorts the sub-arrays.
              </p>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div className="bg-red-50 p-3 rounded">
                  <strong className="text-red-700">Time Complexity:</strong>
                  <div>Best: O(n log n)</div>
                  <div>Average: O(n log n)</div>
                  <div>Worst: O(n²)</div>
                </div>
                <div className="bg-blue-50 p-3 rounded">
                  <strong className="text-blue-700">Space Complexity:</strong>
                  <div>O(log n) - In-place</div>
                </div>
                <div className="bg-green-50 p-3 rounded">
                  <strong className="text-green-700">Properties:</strong>
                  <div>• Not stable</div>
                  <div>• In-place</div>
                  <div>• Fast in practice</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Code Smell Detection Panel */}
        <CodeSmellPanel 
          isOpen={isPanelOpen} 
          onToggle={() => setIsPanelOpen(!isPanelOpen)} 
        />

        {/* Navigation */}
        <div className="mt-8 flex justify-center">
          <Link 
            to="/" 
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}