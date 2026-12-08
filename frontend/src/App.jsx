import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import NavBar from './components/NavBar'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import BookParcelPage from './pages/BookParcelPage'
import MyParcelsPage from './pages/MyParcelsPage'
import './App.css'

const AgentPanel = lazy(() => import('./pages/AgentPanel'))

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />
        <main className="page-shell">
          <Suspense fallback={<div className="loading-panel">Loading agent tools…</div>}>
            <Routes>
              <Route path="/" element={<LoginPage />} />
              <Route path="/book" element={<ProtectedRoute><BookParcelPage /></ProtectedRoute>} />
              <Route path="/my-parcels" element={<ProtectedRoute><MyParcelsPage /></ProtectedRoute>} />
              <Route path="/agent" element={<ProtectedRoute role="agent"><AgentPanel /></ProtectedRoute>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
