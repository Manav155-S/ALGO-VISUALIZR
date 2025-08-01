import { useState, useEffect } from "react";
import { Sparkles, Loader2, Lightbulb, Code, AlertTriangle, CheckCircle, XCircle, RefreshCcw, Clipboard } from 'lucide-react';

export default function CodeSmellPanel({ isOpen, onToggle }) {
  const [code, setCode] = useState("");
  const [warnings, setWarnings] = useState([]);
  const [analysisType, setAnalysisType] = useState("general"); // "general" or "tree"
  const [selectedLanguage, setSelectedLanguage] = useState("javascript"); // New state for language selection
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');

  // Function to copy text to clipboard (using document.execCommand for broader iframe compatibility)
  const copyToClipboard = (text) => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      setCopyStatus('Copied!');
    } catch (err) {
      setCopyStatus('Failed to copy.');
    }
    document.body.removeChild(textarea);
    setTimeout(() => setCopyStatus(''), 2000); // Clear status after 2 seconds
  };

  const analyzeTreeCode = (inputCode) => {
    const detectedWarnings = [];
    const lines = inputCode.toLowerCase().split('\n');
    
    // Tree-specific analysis flags
    let hasRecursion = false;
    let hasNullCheck = false;
    let hasBaseCase = false;
    let recursionDepth = 0;
    let treeTraversalType = null;
    let hasMemoryLeak = false;
    let hasInfiniteRecursion = false;
    let hasStackOverflow = false;
    
    // Tree algorithm patterns (for identification)
    const treePatterns = {
      inorder: /inorder|left.*root.*right/i,
      preorder: /preorder|root.*left.*right/i,
      postorder: /postorder|left.*right.*root/i,
      levelorder: /levelorder|breadth.*first|bfs|queue/i,
      dfs: /depth.*first|dfs/i,
      bst: /binary.*search.*tree|bst/i,
      avl: /avl.*tree|balanced.*tree/i,
      heap: /heap|priority.*queue/i
    };

    // Check for tree traversal patterns
    Object.entries(treePatterns).forEach(([type, pattern]) => {
      if (pattern.test(inputCode)) {
        treeTraversalType = type;
      }
    });

    lines.forEach((line, index) => {
      const trimmedLine = line.trim();
      
      // Skip empty lines and comments
      if (!trimmedLine || trimmedLine.startsWith('//') || trimmedLine.startsWith('/*') || trimmedLine.startsWith('*')) {
        return;
      }

      // Check for recursion (simplified: if function name appears in its body)
      // This is a basic check and can be improved with AST parsing for accuracy
      if (trimmedLine.includes('return') && (trimmedLine.includes('(') || trimmedLine.includes('function'))) {
        hasRecursion = true;
        recursionDepth++;
      }

      // Check for null/undefined checks
      if (trimmedLine.includes('null') || trimmedLine.includes('undefined') || 
          trimmedLine.includes('!node') || trimmedLine.includes('node ==')) {
        hasNullCheck = true;
      }

      // Check for base case (simplified: common return patterns in recursive functions)
      if ((trimmedLine.includes('if') && trimmedLine.includes('null')) ||
          (trimmedLine.includes('if') && trimmedLine.includes('!node')) ||
          (trimmedLine.includes('return') && (trimmedLine.includes('null') || trimmedLine.includes('0')) || trimmedLine.includes('return;'))) {
        hasBaseCase = true;
      }

      // Check for potential infinite recursion (if recursion detected but no base case after some lines)
      if (hasRecursion && !hasBaseCase && index > 10) { // Arbitrary line threshold
        hasInfiniteRecursion = true;
      }

      // Check for memory leaks (simple check for 'new' without 'delete' in C++/Java context, less relevant for JS GC)
      // This is more of a generic 'resource management' smell for JS, e.g., un-dereferenced large objects
      if (trimmedLine.includes('new ') && !trimmedLine.includes('delete') && 
          (trimmedLine.includes('node') || trimmedLine.includes('tree')) && analysisType !== 'general') { // Only for tree context
        hasMemoryLeak = true;
      }

      // Check for potential stack overflow (deep recursion without iterative alternative)
      if (recursionDepth > 5 && !trimmedLine.includes('iterative')) { // Arbitrary depth threshold
        hasStackOverflow = true;
      }
    });

    // Generate tree-specific warnings
    if (hasRecursion && !hasNullCheck) {
      detectedWarnings.push({
        type: 'tree-safety',
        icon: '⚠️',
        message: 'Missing null checks in recursive tree function - potential runtime errors',
        severity: 'high',
        suggestion: 'Add null checks: `if (!node) return null;`'
      });
    }

    if (hasRecursion && !hasBaseCase) {
      detectedWarnings.push({
        type: 'tree-recursion',
        icon: '🔄', // Changed from '?'
        message: 'Missing base case in recursive function - infinite recursion risk',
        severity: 'high',
        suggestion: 'Ensure proper base case handling for null nodes or leaf nodes.'
      });
    }

    if (hasStackOverflow) {
      detectedWarnings.push({
        type: 'tree-performance',
        icon: '📚',
        message: 'Deep recursion detected - consider iterative approach for large trees to avoid stack overflow.',
        severity: 'medium',
        suggestion: 'Use iterative traversal with an explicit stack for better performance and memory management.'
      });
    }

    if (treeTraversalType === 'levelorder' && !inputCode.toLowerCase().includes('queue')) {
      detectedWarnings.push({
        type: 'tree-algorithm',
        icon: '🗂️',
        message: 'Level-order traversal without queue - inefficient implementation for BFS.',
        severity: 'medium',
        suggestion: 'Use a queue data structure for proper Breadth-First Search (BFS) implementation.'
      });
    }

    if (treeTraversalType && inputCode.toLowerCase().includes('array.push') && 
        inputCode.toLowerCase().includes('array.shift')) { // Checking for array as queue
      detectedWarnings.push({
        type: 'tree-performance',
        icon: '⚡',
        message: 'Using `array.shift()` for queue operations can be inefficient (O(n)).',
        severity: 'low',
        suggestion: 'Consider using a `LinkedList` or a custom `Queue` class for O(1) dequeue operations.'
      });
    }

    // Check for balanced tree issues (for BSTs)
    if (treeTraversalType === 'bst' && !inputCode.toLowerCase().includes('balance')) {
      detectedWarnings.push({
        type: 'tree-structure',
        icon: '⚖️',
        message: 'BST without self-balancing mechanism - may degrade to O(n) performance in worst-case scenarios.',
        severity: 'medium',
        suggestion: 'Consider using AVL tree or Red-Black tree for guaranteed O(log n) operations.'
      });
    }

    // Check for memory management (more relevant for C++/Java, but good to mention for JS too)
    if (hasMemoryLeak) {
      detectedWarnings.push({
        type: 'tree-memory',
        icon: '💾',
        message: 'Potential memory leak or inefficient object creation in tree node operations.',
        severity: 'medium',
        suggestion: 'Ensure proper cleanup of tree nodes (if applicable) or optimize object reuse.'
      });
    }

    // Tree complexity analysis (basic pattern matching)
    const complexityPatterns = {
      'O(n²)': /nested.*loop|bubble.*sort/i, // General, but can apply if tree logic is bad
      'O(n log n)': /merge.*sort|heap.*sort|quick.*sort/i,
      'O(log n)': /binary.*search|balanced.*tree/i,
      'O(n)': /linear.*search|tree.*traversal/i
    };

    Object.entries(complexityPatterns).forEach(([complexity, pattern]) => {
      if (pattern.test(inputCode)) {
        if (complexity === 'O(n²)' && treeTraversalType) { // Only if it's a tree algo and O(n^2) is bad
          detectedWarnings.push({
            type: 'tree-complexity',
            icon: '🐌',
            message: `Detected potential ${complexity} complexity in tree operations - consider optimizing.`,
            severity: 'medium',
            suggestion: 'Tree operations should ideally be O(log n) or O(n) for traversals.'
          });
        }
      }
    });

    return detectedWarnings;
  };

  const analyzeGeneralCode = (inputCode) => {
    const detectedWarnings = [];
    const lines = inputCode.toLowerCase().split('\n');
    
    // Track nesting levels
    let nestedLoops = 0;
    let maxNesting = 0;
    let currentNesting = 0;
    let forLoopCount = 0;
    let whileLoopCount = 0;
    
    // Patterns to detect (made slightly more language-agnostic where possible)
    const loopPatterns = [
      /\b(for|while|foreach)\s*\(.*\)/, // Catches `for (...)` in C++/Java/JS
      /\bfor\s+\w+\s+in\s+/, // JS specific
      /\bwhile\s+\w+/ // JS/C++/Java
    ];
    
    const inefficientPatterns = [
      { pattern: /\.length\s*\)/g, message: "Array/collection length called in loop condition - cache it for better performance" },
      { pattern: /\[\s*\w+\s*\]\s*=.*\[\s*\w+\s*\]/g, message: "Potential unnecessary array/collection access pattern or redundant assignment" },
      { pattern: /sort\s*\(.*\)\s*\[/g, message: "Sorting before accessing single element - inefficient if only one element is needed" },
      // Basic C/C++ specific patterns (can be expanded)
      { pattern: /malloc\s*\(.*\)\s*;/g, message: "Dynamic memory allocation detected - ensure corresponding `free()` calls to prevent memory leaks." },
      { pattern: /new\s+\w+\s*\[.*\]\s*;/g, message: "Dynamic array allocation detected - ensure corresponding `delete[]` to prevent memory leaks." },
      { pattern: /goto\s+\w+;/g, message: "Use of `goto` statement - generally discouraged for readability and maintainability. Consider refactoring with loops or functions." }
    ];

    lines.forEach((line, index) => {
      const trimmedLine = line.trim();
      
      // Skip empty lines and comments
      if (!trimmedLine || trimmedLine.startsWith('//') || trimmedLine.startsWith('/*') || trimmedLine.startsWith('*')) {
        return;
      }

      // Basic nesting detection (can be inaccurate without AST)
      const openBraceCount = (trimmedLine.match(/{/g) || []).length;
      const closeBraceCount = (trimmedLine.match(/}/g) || []).length;

      currentNesting += openBraceCount;
      currentNesting -= closeBraceCount; // Decrement for closing braces

      maxNesting = Math.max(maxNesting, currentNesting);

      // Check for loop patterns
      const isLoop = loopPatterns.some(pattern => pattern.test(trimmedLine));
      
      if (isLoop) {
        if (trimmedLine.includes('for')) forLoopCount++;
        if (trimmedLine.includes('while')) whileLoopCount++;
        
        if (currentNesting >= 2) { // Consider nested if already inside a loop/block
          nestedLoops++;
        }
      }
      
      // Check for inefficient patterns
      inefficientPatterns.forEach(({ pattern, message }) => {
        if (pattern.test(trimmedLine)) {
          detectedWarnings.push({
            type: 'performance',
            icon: '⚡',
            message,
            line: index + 1,
            severity: 'medium',
            suggestion: `Consider refactoring line ${index + 1} for efficiency.`
          });
        }
      });
    });

    // Generate warnings based on analysis
    if (maxNesting >= 3) {
      detectedWarnings.push({
        type: 'complexity',
        icon: '🚨',
        message: `Triple nested loops detected — potential O(n³) complexity.`,
        severity: 'high',
        suggestion: 'Refactor to reduce nesting or consider more efficient algorithms.'
      });
    } else if (maxNesting >= 2) {
      detectedWarnings.push({
        type: 'complexity',
        icon: '⚠️',
        message: `Nested loops detected — potential O(n²) complexity.`,
        severity: 'medium',
        suggestion: 'Analyze inner loop operations; consider optimizing or using hash maps.'
      });
    }

    if (forLoopCount > 3) {
      detectedWarnings.push({
        type: 'pattern',
        icon: '🔄',
        message: `Multiple independent loops (${forLoopCount} for loops) — consider optimizing with single pass if possible.`,
        severity: 'medium',
        suggestion: 'Sometimes multiple passes are necessary, but review for opportunities to combine operations.'
      });
    }
    if (whileLoopCount > 2) {
      detectedWarnings.push({
        type: 'pattern',
        icon: '🔄',
        message: `Multiple while loops (${whileLoopCount}) — ensure termination conditions are robust.`,
        severity: 'medium',
        suggestion: 'Long-running or complex while loops can be harder to debug; consider breaking down logic.'
      });
    }

    // Check for specific algorithm smells
    if (inputCode.toLowerCase().includes('bubble') && nestedLoops > 0) {
      detectedWarnings.push({
        type: 'algorithm',
        icon: '🐌',
        message: 'Bubble sort detected — consider more efficient algorithms like Quick Sort or Merge Sort for larger datasets.',
        severity: 'low',
        suggestion: 'For N > 1000, O(N log N) algorithms are significantly faster.'
      });
    }

    // Check for repeated array scans (simple heuristic)
    const arrayAccessCount = (inputCode.match(/\[\s*\w+\s*\]/g) || []).length;
    if (arrayAccessCount > 10 && lines.length > 20) { // Only flag for larger code blocks
      detectedWarnings.push({
        type: 'performance',
        icon: '🔍',
        message: 'Excessive array/collection access detected — consider caching values or optimizing data access patterns.',
        severity: 'medium',
        suggestion: 'If the same element is accessed multiple times, store it in a local variable.'
      });
    }

    return detectedWarnings;
  };

  // Main analysis effect
  useEffect(() => {
    if (code.trim()) {
      const detectedWarnings = analysisType === 'tree' 
        ? analyzeTreeCode(code) 
        : analyzeGeneralCode(code);
      setWarnings(detectedWarnings);
      setAiSuggestions(null); // Clear AI suggestions on new code/analysis type
    } else {
      setWarnings([]);
      setAiSuggestions(null);
    }
  }, [code, analysisType, selectedLanguage]); // Added selectedLanguage to dependencies

  // AI Integration: Call Gemini API for advanced suggestions
  const fetchAISuggestions = async () => {
    if (!code.trim()) {
      alert('Please enter some code to get AI suggestions.');
      return;
    }

    setIsLoadingAi(true);
    setAiSuggestions(null); // Clear previous suggestions

    try {
      const prompt = `Analyze the following ${selectedLanguage} code for potential improvements, optimizations, or alternative approaches. Focus on algorithm efficiency, readability, and common pitfalls. Provide a concise summary and then specific, actionable suggestions.
      
Code:
\`\`\`${selectedLanguage === 'c++' ? 'cpp' : selectedLanguage}
${code}
\`\`\`

Detected static analysis warnings (if any, use these as context but provide more depth):
${warnings.length > 0 ? warnings.map(w => `- [${w.severity.toUpperCase()}] ${w.message} (Suggestion: ${w.suggestion})`).join('\n') : 'None'}

Consider:
- Time and space complexity improvements.
- Readability and maintainability.
- Edge cases not handled.
- More idiomatic or modern ${selectedLanguage} patterns.
- Alternative algorithms if applicable.

Format your response as a markdown string.`;

      let chatHistory = [];
      chatHistory.push({ role: "user", parts: [{ text: prompt }] });
      const payload = { contents: chatHistory };
      const apiKey = ""; // Canvas will automatically provide the API key at runtime
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      // --- START OF DEBUGGING IMPROVEMENTS ---
      console.log("Gemini API Response:", result); // Log the full response for debugging

      if (result.candidates && result.candidates.length > 0 &&
          result.candidates[0].content && result.candidates[0].content.parts &&
          result.candidates[0].content.parts.length > 0 &&
          result.candidates[0].content.parts[0].text) { // Added check for text existence
        const text = result.candidates[0].content.parts[0].text;
        setAiSuggestions(text);
      } else if (result.promptFeedback && result.promptFeedback.blockReason) {
          // Handle cases where the prompt was blocked (e.g., safety reasons)
          setAiSuggestions(`AI could not generate suggestions. Reason: ${result.promptFeedback.blockReason}. Please try a different input.`);
          console.error("Gemini API blocked prompt:", result.promptFeedback.blockReason);
      }
      else {
        setAiSuggestions("Sorry, I couldn't generate suggestions at this time. The AI response was empty or malformed. Please try again.");
        console.error("Gemini API response was empty or malformed:", result);
      }
      // --- END OF DEBUGGING IMPROVEMENTS ---

    } catch (error) {
      console.error("Error fetching AI suggestions:", error);
      setAiSuggestions("Failed to fetch AI suggestions. Please check your network connection, API key (if applicable), or try again later.");
    } finally {
      setIsLoadingAi(false);
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return 'border-red-400 bg-red-50 text-red-800';
      case 'medium': return 'border-yellow-400 bg-yellow-50 text-yellow-800';
      case 'low': return 'border-blue-400 bg-blue-50 text-blue-800';
      default: return 'border-gray-400 bg-gray-50 text-gray-800';
    }
  };

  const exampleCodes = {
    javascript: `// Example: Bubble Sort Implementation (JavaScript)
for (let i = 0; i < array.length; i++) {
  for (let j = 0; j < array.length - 1; j++) {
    if (array[j] > array[j + 1]) {
      let temp = array[j];
      array[j] = array[j + 1];
      array[j + 1] = temp;
    }
  }
}`,
    cpp: `// Example: Bubble Sort Implementation (C++)
void bubbleSort(int arr[], int n) {
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j+1]) {
                int temp = arr[j];
                arr[j] = arr[j+1];
                arr[j+1] = temp;
            }
        }
    }
}`,
    python: `## Example: Bubble Sort Implementation (Python)
def bubble_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        for j in range(n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
`,
    java: `// Example: Bubble Sort Implementation (Java)
class Solution {
    public void bubbleSort(int[] arr) {
        int n = arr.length;
        for (int i = 0; i < n - 1; i++) {
            for (let j = 0; j < n - i - 1; j++) {
                if (arr[j] > arr[j + 1]) {
                    int temp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = temp;
                }
            }
        }
    }
}`,
    tree: `// Example: Binary Tree Inorder Traversal (JavaScript)
function inorderTraversal(node) {
  if (node === null) { // Explicit null check
    return; // Base case
  }
  inorderTraversal(node.left);
  console.log(node.value);
  inorderTraversal(node.right);
}

// Problematic version without null check
function badTraversal(node) {
  badTraversal(node.left);  // Missing null check!
  console.log(node.value);
  badTraversal(node.right);
}`
  };

  // Determine which example code to load based on analysisType and selectedLanguage
  const getExampleCode = () => {
    if (analysisType === 'tree') {
      return exampleCodes.tree; // Tree always uses JS example for now
    }
    return exampleCodes[selectedLanguage] || exampleCodes.javascript; // Default to JS if language not found
  };

  return (
    <div className={`fixed right-0 top-0 h-full bg-white shadow-lg border-l border-gray-200 transition-transform duration-300 z-50 ${
      isOpen ? 'translate-x-0' : 'translate-x-full'
    }`} style={{ width: '450px' }}>
      
      {/* Toggle Button */}
      <button
        onClick={onToggle}
        className="absolute -left-12 top-4 bg-blue-600 text-white p-3 rounded-l-lg shadow-lg hover:bg-blue-700 transition"
        title={isOpen ? "Close Code Analysis" : "Open Code Analysis"}
      >
        {isOpen ? <XCircle className="w-5 h-5" /> : <Code className="w-5 h-5" />}
      </button>

      <div className="h-full flex flex-col p-6 overflow-y-auto">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-purple-500" />
            Smart Code Analyzer
          </h2>
          <p className="text-gray-600 text-sm">
            Advanced code analysis for algorithms and data structures.
          </p>
        </div>

        {/* Analysis Type Toggle */}
        <div className="mb-4">
          <label className="block text-gray-700 font-semibold mb-2">
            Analysis Mode:
          </label>
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => { setAnalysisType('general'); setSelectedLanguage('javascript'); setCode(''); }} // Reset language and code
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition ${
                analysisType === 'general' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-200'
              }`}
            >
              📊 General Code
            </button>
            <button
              onClick={() => { setAnalysisType('tree'); setSelectedLanguage('javascript'); setCode(''); }} // Tree analysis is currently JS-focused
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition ${
                analysisType === 'tree' 
                  ? 'bg-white text-green-600 shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-200'
              }`}
            >
              🌳 Tree Algorithms
            </button>
          </div>
        </div>

        {/* Language Selection (only for General Code mode) */}
        {analysisType === 'general' && (
          <div className="mb-4">
            <label className="block text-gray-700 font-semibold mb-2">
              Code Language:
            </label>
            <select
              value={selectedLanguage}
              onChange={(e) => { setSelectedLanguage(e.target.value); setCode(''); }} // Clear code on language change
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-800"
            >
              <option value="javascript">JavaScript</option>
              <option value="cpp">C / C++</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="pseudo-code">Pseudo-code</option>
            </select>
          </div>
        )}

        {/* Code Input */}
        <div className="mb-6">
          <label className="block text-gray-700 font-semibold mb-2">
            Code Input:
          </label>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={getExampleCode()} // Use dynamic example code
            className="w-full h-48 p-3 border border-gray-300 rounded-lg font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-900 text-green-400"
          />
          <div className="flex justify-between mt-2">
            <button
              onClick={() => setCode(getExampleCode())} // Load dynamic example
              className="text-sm text-blue-600 hover:text-blue-800 underline flex items-center gap-1"
            >
              <Lightbulb className="w-4 h-4" /> Load Example
            </button>
            <button
              onClick={() => setCode("")}
              className="text-sm text-gray-600 hover:text-gray-800 underline flex items-center gap-1"
            >
              <XCircle className="w-4 h-4" /> Clear
            </button>
          </div>
        </div>

        {/* Analysis Results */}
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            {analysisType === 'tree' ? '🌳' : '📊'} Static Analysis Results:
          </h3>
          
          {warnings.length === 0 ? (
            <div className="text-center py-8">
              {code.trim() ? (
                <div className="text-green-600">
                  <div className="text-4xl mb-2">✅</div>
                  <p className="font-semibold">No immediate issues detected!</p>
                  <p className="text-sm text-gray-600 mt-1">
                    Your {analysisType} code looks clean from basic smells.
                  </p>
                </div>
              ) : (
                <div className="text-gray-500">
                  <div className="text-4xl mb-2">📝</div>
                  <p>Paste some {analysisType} code to start analysis.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {warnings.map((warning, index) => (
                <div
                  key={index}
                  className={`p-3 rounded-lg border-l-4 ${getSeverityColor(warning.severity)}`}
                >
                  <div className="flex items-start gap-2">
                    <span className="text-lg flex-shrink-0">{warning.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm leading-tight">
                        {warning.message}
                      </p>
                      {warning.suggestion && (
                        <p className="text-xs mt-2 p-2 bg-white/50 rounded border-l-2 border-gray-300">
                          💡 <strong>Suggestion:</strong> {warning.suggestion}
                        </p>
                      )}
                      {warning.line && (
                        <p className="text-xs mt-1 opacity-75">
                          Line {warning.line}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-2">
                        <span className={`text-xs px-2 py-1 rounded ${
                          warning.severity === 'high' ? 'bg-red-200 text-red-800' :
                          warning.severity === 'medium' ? 'bg-yellow-200 text-yellow-800' :
                          'bg-blue-200 text-blue-800'
                        }`}>
                          {warning.severity.toUpperCase()}
                        </span>
                        <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">
                          {warning.type}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI Powered Suggestions */}
        <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg shadow-inner">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-600" /> AI-Powered Suggestions:
          </h3>
          <button
            onClick={fetchAISuggestions}
            disabled={isLoadingAi || !code.trim()}
            className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoadingAi ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Generating...
              </>
            ) : (
              <>
                <Lightbulb className="w-4 h-4" /> Get Smart Suggestions
              </>
            )}
          </button>

          {aiSuggestions && (
            <div className="mt-4 bg-white rounded-lg p-3 border border-purple-200 relative">
              <div 
                className="prose prose-sm max-w-none text-gray-700" 
                dangerouslySetInnerHTML={{ __html: aiSuggestions.replace(/\n/g, '<br/>') }} // Basic markdown to HTML
              />
              <button 
                onClick={() => copyToClipboard(aiSuggestions)}
                className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 transition"
                title="Copy to clipboard"
              >
                <Clipboard className="w-4 h-4" />
              </button>
              {copyStatus && (
                <span className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded shadow-lg">
                  {copyStatus}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Tips Section */}
        <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg">
          <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
            💡 {analysisType === 'tree' ? 'Tree Algorithm' : 'Optimization'} Tips:
          </h4>
          <ul className="text-sm text-gray-600 space-y-1">
            {analysisType === 'tree' ? (
              <>
                <li>• Always check for null nodes in recursive functions.</li>
                <li>• Implement proper base cases to prevent infinite recursion.</li>
                <li>• Consider iterative approaches for deep trees to avoid stack overflow.</li>
                <li>• Use appropriate data structures (Queue for BFS, Stack for DFS).</li>
                <li>• Balance trees to maintain O(log n) operations (for BSTs).</li>
                <li>• Handle edge cases (empty trees, single nodes).</li>
              </>
            ) : (
              <>
                <li>• Avoid excessive nested loops when possible.</li>
                <li>• Cache array.length in loop conditions to prevent re-calculation.</li>
                <li>• Consider using more efficient algorithms (e.g., O(N log N) instead of O(N²)).</li>
                <li>• Use built-in array methods (`map`, `filter`, `reduce`) for cleaner, often optimized code.</li>
                <li>• Break down complex functions into smaller, manageable parts.</li>
              </>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
