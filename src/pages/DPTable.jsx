import React from 'react';

const DPTable = ({ table, currentCell, problem, inputs }) => {
  if (!table || table.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
        <p className="text-gray-500 text-center">
          Click "Start Simulation" to see the DP table visualization
        </p>
      </div>
    );
  }

  const getCellColor = (i, j) => {
    if (currentCell && currentCell.i === i && currentCell.j === j) {
      return 'bg-yellow-300 border-yellow-500 shadow-lg transform scale-110';
    }
    if (table[i] && table[i][j] !== undefined && table[i][j] !== null && table[i][j] !== '') {
      return 'bg-green-100 border-green-400 text-green-800';
    }
    return 'bg-gray-50 border-gray-300 text-gray-400';
  };

  const getHeaderLabels = () => {
    switch (problem) {
      case 'lcs':
      case 'editDistance':
        return {
          row: inputs.text1 ? inputs.text1.split('') : [],
          col: inputs.text2 ? inputs.text2.split('') : []
        };
      case 'knapsack':
        return {
          row: inputs.weights || [],
          col: Array.from({ length: inputs.capacity + 1 }, (_, i) => i)
        };
      case 'coinChange':
        return {
          row: inputs.coins || [],
          col: Array.from({ length: inputs.target + 1 }, (_, i) => i)
        };
      default:
        return { row: [], col: [] };
    }
  };

  const { row: rowLabels, col: colLabels } = getHeaderLabels();
  const maxCells = 15; // Limit display for large tables
  const displayRows = Math.min(table.length, maxCells);
  const displayCols = table[0] ? Math.min(table[0].length, maxCells) : 0;

  return (
    <div className="overflow-auto max-h-96">
      <div className="inline-block min-w-full">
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

export default DPTable;