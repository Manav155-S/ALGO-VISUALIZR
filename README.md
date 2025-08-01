# 🚀 AlgoVisualizer: A Visual Guide to Data Structures & Algorithms

An interactive web application built with React and Tailwind CSS to visualize fundamental data structures and algorithms. This project provides a hands-on learning experience with real-time animations for sorting, tree traversals, graph algorithms, and dynamic programming.

**[Live Demo Hosted on Vercel](https://algovisualizer-sbpm0jp9f-sainimanav155-gmailcoms-projects.vercel.app/)** 

![AlgoVisualizer Home Page](https://prnt.sc/L1XMW7VG_vUi) 

---

## ✨ Features

* **Interactive Visualizers:** Step-by-step animations for a wide range of algorithms.
    * **Sorting:** Bubble Sort, Selection Sort, Insertion Sort, Merge Sort, and Quick Sort.
    * **Trees:** Inorder, Preorder, Postorder, and Level-order traversals, plus Max Path Sum.
    * **Graphs:** BFS, DFS, Dijkstra's Shortest Path, and Topological Sort.
    * **Dynamic Programming:** Longest Common Subsequence, Edit Distance, 0/1 Knapsack, and more.
* **Real-World Scenarios:** Understand algorithms through relatable examples like sorting game scores or analyzing city routes.
* **AI-Powered Code Analyzer:** Paste your own code and get intelligent feedback on efficiency, readability, and potential bugs from the Google Gemini API.
* **Custom Inputs & Controls:** Build your own trees, graphs, or arrays to visualize. Control the animation speed for a personalized learning pace.
* **Responsive Design:** A clean, modern UI that works seamlessly across devices.

## 🛠️ Tech Stack

* **Frontend:** React.js
* **Styling:** Tailwind CSS
* **Routing:** React Router
* **Icons:** Lucide React
* **Deployment:** Vercel

## ⚙️ Project Architecture

The application is a **Single-Page Application (SPA)** built with a component-based architecture.

1.  **`main.jsx`**: The entry point that renders the `App` and sets up `BrowserRouter` for client-side routing.
2.  **`App.jsx`**: The root component that renders the persistent `Navbar` and the `AppRoutes` component.
3.  **`AppRoutes.jsx`**: Defines the URL paths for each visualizer (e.g., `/sorting`, `/trees`) and maps them to their respective components.
4.  **Visualizer Components** (e.g., `SortingVisualizer.jsx`, `TreeVisualizer.jsx`): Each visualizer is a self-contained component that manages its own state using React hooks (`useState`, `useRef`).
5.  **Animation Logic:** Animations are created using `async/await` functions combined with a `sleep` utility. State is updated after each step of the algorithm, and React's re-rendering mechanism creates the visual step-by-step effect.
6.  **Canvas Rendering** (`TreeCanvas.jsx`): For non-linear structures like trees, the HTML5 Canvas API is used to dynamically calculate node positions and draw the visualization.

## 🚀 Getting Started

To run this project locally:

1.  Clone the repository:
    ```bash
    git clone [https://github.com/your-username/AlgoVisualizer.git](https://github.com/your-username/AlgoVisualizer.git)
    ```
2.  Navigate to the project directory:
    ```bash
    cd AlgoVisualizer
    ```
3.  Install dependencies:
    ```bash
    npm install
    ```
4.  Start the development server:
    ```bash
    npm run dev
    ```
5.  Open your browser and go to `http://localhost:5173` (or the port shown in the terminal).

## Future Improvements

* **Path Reconstruction:** Implement path tracing for Dynamic Programming to show the actual solution (e.g., the items chosen for the knapsack).
* **State Persistence:** Use URL parameters to save a user's custom configuration, making it shareable.
* **Enhanced Accessibility:** Add more ARIA attributes to improve usability for screen reader users.