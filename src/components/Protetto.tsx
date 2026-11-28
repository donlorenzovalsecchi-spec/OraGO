import { Navigate, Outlet } from 'react-router-dom'
import { useSessione } from '../context/Sessione'

export function SoloCoordinatore() {
  const { isCoordinatore } = useSessione()
  return isCoordinatore ? <Outlet /> : <Navigate to="/" replace />
}
