import { Navigate, Route, Routes } from 'react-router-dom'
import { GroupStage } from './tournament/GroupStage'
import { Bracket } from './tournament/Bracket'

export function Tournament() {
  return (
    <Routes>
      <Route path="groups" element={<GroupStage />} />
      <Route path="bracket" element={<Bracket />} />
      <Route path="*" element={<Navigate to="groups" replace />} />
    </Routes>
  )
}

