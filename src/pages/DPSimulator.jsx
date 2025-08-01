import { useEffect, useRef } from 'react';

const DPSimulator = ({
  problem,
  inputs,
  isRunning,
  isPaused,
  speed,
  onStepUpdate,
  onTableUpdate,
  onCellUpdate,
  onEquationUpdate,
  onResultUpdate,
  onOperationIncrement,
  onComplete
}) => {
  const animationRef = useRef(null);
  const stepRef = useRef(0);
  const totalStepsRef = useRef(0);

  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  // Initialize DP table based on problem type
  const initializeTable = () => {
    switch (problem) {
      case 'lcs':
      case 'editDistance': {
        const m = (inputs.text1?.length || 0) + 1;
        const n = (inputs.text2?.length || 0) + 1;
        return Array(m).fill().map(() => Array(n).fill(null));
      }
      
      case 'knapsack': {
        const items = inputs.weights?.length || 0;
        const capacity = inputs.capacity || 0;
        return Array(items + 1).fill().map(() => Array(capacity + 1).fill(null));
      }
      
      case 'coinChange': {
        const coins = inputs.coins?.length || 0;
        const target = inputs.target || 0;
        return Array(coins + 1).fill().map(() => Array(target + 1).fill(null));
      }
      
      case 'fibonacci':
      case 'climbingStairs': {
        const n = inputs.target || 0;
        return [Array(n + 1).fill(null)];
      }
      
      default:
        return [];
    }
  };

  // Get equation text for current calculation
  const getEquation = (problem, i, j, table, inputs) => {
    switch (problem) {
      case 'lcs':
        if (i === 0 || j === 0) return 'dp[i][j] = 0 (base case)';
        const char1 = inputs.text1[i - 1];
        const char2 = inputs.text2[j - 1];
        if (char1 === char2) {
          return `'${char1}' = '${char2}' → dp[${i}][${j}] = 1 + dp[${i-1}][${j-1}] = 1 + ${table[i-1][j-1]} = ${1 + table[i-1][j-1]}`;
        }
        return `'${char1}' ≠ '${char2}' → dp[${i}][${j}] = max(dp[${i-1}][${j}], dp[${i}][${j-1}]) = max(${table[i-1][j]}, ${table[i][j-1]}) = ${Math.max(table[i-1][j], table[i][j-1])}`;
      
      case 'editDistance':
        if (i === 0) return `dp[${i}][${j}] = ${j} (insert ${j} characters)`;
        if (j === 0) return `dp[${i}][${j}] = ${i} (delete ${i} characters)`;
        const c1 = inputs.text1[i - 1];
        const c2 = inputs.text2[j - 1];
        if (c1 === c2) {
          return `'${c1}' = '${c2}' → dp[${i}][${j}] = dp[${i-1}][${j-1}] = ${table[i-1][j-1]} (no operation needed)`;
        }
        const replace = table[i-1][j-1] + 1;
        const insert = table[i][j-1] + 1;
        const delete_ = table[i-1][j] + 1;
        return `'${c1}' ≠ '${c2}' → dp[${i}][${j}] = 1 + min(${table[i-1][j-1]}, ${table[i][j-1]}, ${table[i-1][j]}) = ${Math.min(replace, insert, delete_)}`;
      
      case 'knapsack':
        if (i === 0 || j === 0) return 'dp[i][j] = 0 (base case)';
        const weight = inputs.weights[i - 1];
        const value = inputs.values[i - 1];
        if (weight > j) {
          return `weight[${i-1}] = ${weight} > capacity ${j} → dp[${i}][${j}] = dp[${i-1}][${j}] = ${table[i-1][j]}`;
        }
        const include = value + table[i-1][j-weight];
        const exclude = table[i-1][j];
        return `weight[${i-1}] = ${weight} ≤ ${j} → dp[${i}][${j}] = max(${exclude}, ${value} + dp[${i-1}][${j-weight}]) = max(${exclude}, ${include}) = ${Math.max(include, exclude)}`;
      
      case 'coinChange':
        if (j === 0) return `dp[${i}][${j}] = 0 (0 coins needed for amount 0)`;
        if (i === 0) return `dp[${i}][${j}] = ∞ (impossible without coins)`;
        const coin = inputs.coins[i - 1];
        if (coin > j) {
          return `coin[${i-1}] = ${coin} > amount ${j} → dp[${i}][${j}] = dp[${i-1}][${j}] = ${table[i-1][j]}`;
        }
        const use = table[i][j - coin] + 1;
        const skip = table[i-1][j];
        return `coin[${i-1}] = ${coin} ≤ ${j} → dp[${i}][${j}] = min(dp[${i-1}][${j}], 1 + dp[${i}][${j-coin}]) = min(${skip}, ${use}) = ${Math.min(use, skip)}`;
      
      case 'fibonacci':
        if (j === 0 || j === 1) return `dp[${j}] = ${j} (base case)`;
        return `dp[${j}] = dp[${j-1}] + dp[${j-2}] = ${table[0][j-1]} + ${table[0][j-2]} = ${table[0][j-1] + table[0][j-2]}`;
      
      case 'climbingStairs':
        if (j === 0 || j === 1) return `dp[${j}] = 1 (base case)`;
        return `dp[${j}] = dp[${j-1}] + dp[${j-2}] = ${table[0][j-1]} + ${table[0][j-2]} = ${table[0][j-1] + table[0][j-2]}`;
      
      default:
        return `dp[${i}][${j}] = computed`;
    }
  };

  // Calculate total steps for progress tracking
  const getTotalSteps = () => {
    switch (problem) {
      case 'lcs':
      case 'editDistance':
        return ((inputs.text1?.length || 0) + 1) * ((inputs.text2?.length || 0) + 1);
      case 'knapsack':
        return ((inputs.weights?.length || 0) + 1) * ((inputs.capacity || 0) + 1);
      case 'coinChange':
        return ((inputs.coins?.length || 0) + 1) * ((inputs.target || 0) + 1);
      case 'fibonacci':
      case 'climbingStairs':
        return (inputs.target || 0) + 1;
      default:
        return 0;
    }
  };

  // Solve LCS problem
  const solveLCS = async (table) => {
    const text1 = inputs.text1 || '';
    const text2 = inputs.text2 || '';
    const m = text1.length + 1;
    const n = text2.length + 1;

    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) {
        if (!isRunning || isPaused) return;
        
        stepRef.current++;
        onStepUpdate(stepRef.current, totalStepsRef.current);
        onCellUpdate({ i, j });
        onOperationIncrement();

        let value;
        if (i === 0 || j === 0) {
          value = 0;
        } else if (text1[i - 1] === text2[j - 1]) {
          value = 1 + table[i - 1][j - 1];
        } else {
          value = Math.max(table[i - 1][j], table[i][j - 1]);
        }

        table[i][j] = value;
        onEquationUpdate(getEquation(problem, i, j, table, inputs));
        onTableUpdate([...table]);
        
        await sleep(speed);
      }
    }
    
    onResultUpdate(table[m - 1][n - 1]);
  };

  // Solve Edit Distance problem
  const solveEditDistance = async (table) => {
    const text1 = inputs.text1 || '';
    const text2 = inputs.text2 || '';
    const m = text1.length + 1;
    const n = text2.length + 1;

    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) {
        if (!isRunning || isPaused) return;
        
        stepRef.current++;
        onStepUpdate(stepRef.current, totalStepsRef.current);
        onCellUpdate({ i, j });
        onOperationIncrement();

        let value;
        if (i === 0) {
          value = j;
        } else if (j === 0) {
          value = i;
        } else if (text1[i - 1] === text2[j - 1]) {
          value = table[i - 1][j - 1];
        } else {
          value = 1 + Math.min(
            table[i - 1][j],     // delete
            table[i][j - 1],     // insert  
            table[i - 1][j - 1]  // replace
          );
        }

        table[i][j] = value;
        onEquationUpdate(getEquation(problem, i, j, table, inputs));
        onTableUpdate([...table]);
        
        await sleep(speed);
      }
    }
    
    onResultUpdate(table[m - 1][n - 1]);
  };

  // Solve Knapsack problem
  const solveKnapsack = async (table) => {
    const weights = inputs.weights || [];
    const values = inputs.values || [];
    const capacity = inputs.capacity || 0;
    const n = weights.length + 1;
    const w = capacity + 1;

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < w; j++) {
        if (!isRunning || isPaused) return;
        
        stepRef.current++;
        onStepUpdate(stepRef.current, totalStepsRef.current);
        onCellUpdate({ i, j });
        onOperationIncrement();

        let value;
        if (i === 0 || j === 0) {
          value = 0;
        } else if (weights[i - 1] <= j) {
          value = Math.max(
            values[i - 1] + table[i - 1][j - weights[i - 1]],
            table[i - 1][j]
          );
        } else {
          value = table[i - 1][j];
        }

        table[i][j] = value;
        onEquationUpdate(getEquation(problem, i, j, table, inputs));
        onTableUpdate([...table]);
        
        await sleep(speed);
      }
    }
    
    onResultUpdate(table[n - 1][w - 1]);
  };

  // Solve Coin Change problem
  const solveCoinChange = async (table) => {
    const coins = inputs.coins || [];
    const target = inputs.target || 0;
    const n = coins.length + 1;
    const t = target + 1;
    const INF = Number.MAX_SAFE_INTEGER;

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < t; j++) {
        if (!isRunning || isPaused) return;
        
        stepRef.current++;
        onStepUpdate(stepRef.current, totalStepsRef.current);
        onCellUpdate({ i, j });
        onOperationIncrement();

        let value;
        if (j === 0) {
          value = 0;
        } else if (i === 0) {
          value = INF;
        } else {
          const coin = coins[i - 1];
          if (coin > j) {
            value = table[i - 1][j];
          } else {
            value = Math.min(table[i - 1][j], table[i][j - coin] + 1);
          }
        }

        table[i][j] = value === INF ? '∞' : value;
        onEquationUpdate(getEquation(problem, i, j, table, inputs));
        onTableUpdate([...table]);
        
        await sleep(speed);
      }
    }
    
    const result = table[n - 1][t - 1];
    onResultUpdate(result === '∞' ? 'Impossible' : result);
  };

  // Solve 1D problems (Fibonacci, Climbing Stairs)
  const solve1D = async (table) => {
    const target = inputs.target || 0;

    for (let j = 0; j <= target; j++) {
      if (!isRunning || isPaused) return;
      
      stepRef.current++;
      onStepUpdate(stepRef.current, totalStepsRef.current);
      onCellUpdate({ i: 0, j });
      onOperationIncrement();

      let value;
      if (problem === 'fibonacci') {
        value = j <= 1 ? j : table[0][j - 1] + table[0][j - 2];
      } else { // climbingStairs
        value = j <= 1 ? 1 : table[0][j - 1] + table[0][j - 2];
      }

      table[0][j] = value;
      onEquationUpdate(getEquation(problem, 0, j, table, inputs));
      onTableUpdate([...table]);
      
      await sleep(speed);
    }
    
    onResultUpdate(table[0][target]);
  };

  // Main simulation runner
  const runSimulation = async () => {
    if (!isRunning || isPaused) return;

    stepRef.current = 0;
    totalStepsRef.current = getTotalSteps();
    
    const table = initializeTable();
    onTableUpdate(table);

    try {
      switch (problem) {
        case 'lcs':
          await solveLCS(table);
          break;
        case 'editDistance':
          await solveEditDistance(table);
          break;
        case 'knapsack':
          await solveKnapsack(table);
          break;
        case 'coinChange':
          await solveCoinChange(table);
          break;
        case 'fibonacci':
        case 'climbingStairs':
          await solve1D(table);
          break;
        default:
          break;
      }
    } catch (error) {
      console.error('Simulation error:', error);
    }

    onCellUpdate(null);
    onEquationUpdate('');
    onComplete();
  };

  // Handle pause/resume logic
  useEffect(() => {
    if (isRunning && !isPaused) {
      animationRef.current = runSimulation();
    }
  }, [isRunning, isPaused, problem, inputs, speed]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        animationRef.current = null;
      }
    };
  }, []);

  return null; // This component only handles logic, no UI
};

export default DPSimulator;