import { Routes, Route } from 'react-router-dom'
import Home from '../pages/Home'
import SortingVisualizer from '../pages/SortingVisualizer'
import TreeVisualizer from '../pages/TreeVisualizer'
import GraphVisualizer from '../pages/GraphVisualizer'
import DynamicProgramming from '../pages/DynamicProgramming'
import DPTable from '../pages/DPTable'
import DPSimulator from '../pages/DPSimulator'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/sorting" element={<SortingVisualizer />} />
      <Route path="/trees" element={<TreeVisualizer />} />
      <Route path="/graphs" element={<GraphVisualizer />} />
      <Route path="/dp" element={<DynamicProgramming />} />
      <Route path="/dynamic-programming" element={<DynamicProgramming />} />
      <Route path="/dp-table" element={<DPTable />} />
      <Route path="/dp-simulator" element={<DPSimulator />} />
    </Routes>
  )
}