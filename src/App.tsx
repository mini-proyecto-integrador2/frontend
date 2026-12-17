import { Route, Routes } from 'react-router-dom'
import LayoutBase from './layouts/LayoutBase'
import Inicio from './pages/Inicio'
import BaseTecnica from './pages/BaseTecnica'
import NoEncontrada from './pages/NoEncontrada'
import Ayuda from './pages/Ayuda'
import Accesibilidad from './pages/Accesibilidad'
import Registro from './pages/Registro'
import RutaPrivada from './components/RutaPrivada'
import Ingresar from './pages/Ingresar'
import CompletarPerfil from './pages/CompletarPerfil'
import Panel from './pages/Panel'
import Perfil from './pages/Perfil'
import CrearSala from './pages/CrearSala'
import Sala from './pages/Sala'

// Rutas del mapa del sitio (C02). Las que aún no tienen historia muestran "En construcción".
export default function App() {
  return (
    <Routes>
      <Route element={<LayoutBase />}>
        {/* Públicas */}
        <Route path="/" element={<Inicio />} />
        <Route path="/ingresar" element={<Ingresar />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/ayuda" element={<Ayuda />} />
        <Route path="/accesibilidad" element={<Accesibilidad />} />

        {/* Privadas (protegidas por RutaPrivada) */}
        <Route element={<RutaPrivada />}>
          <Route path="/completar-perfil" element={<CompletarPerfil />} />
          <Route path="/panel" element={<Panel />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="/salas/nueva" element={<CrearSala />} />
          <Route path="/sala/:id" element={<Sala />} />
        </Route>

        {/* Apoyo */}
        <Route path="/base-tecnica" element={<BaseTecnica />} />
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  )
}
