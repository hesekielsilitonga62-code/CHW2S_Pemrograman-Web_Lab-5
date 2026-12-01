import { Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import AboutUs from './pages/AboutUs.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<AboutUs />} />
        <Route path="/about" element={<AboutUs />} />
      </Route>
    </Routes>
  )
}