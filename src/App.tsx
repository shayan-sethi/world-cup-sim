import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell/AppShell'
import { DataBootstrapper } from './components/DataBootstrapper/DataBootstrapper'
import { Home } from './pages/Home'
import { Tournament } from './pages/Tournament'
import { Results } from './pages/Results'

export default function App() {
  return (
    <DataBootstrapper>
      <AppShell>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tournament/*" element={<Tournament />} />
          <Route path="/results" element={<Results />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </DataBootstrapper>
  )
}
