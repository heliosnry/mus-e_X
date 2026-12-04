import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Charte from './pages/Charte.jsx'
import Salon from './pages/Salon.jsx'
import Roulette from './pages/Roulette.jsx'
import Bourse from './pages/Bourse.jsx'
import Boutique from './pages/Boutique.jsx'
import Album from './pages/Album.jsx'
import FailleTemporelle from './pages/FailleTemporelle.jsx'
import Machine from './pages/Machine.jsx'
import BatailleBrevets from './pages/BatailleBrevets.jsx'
import Gigawatts from './pages/Gigawatts.jsx'
import Mines from './pages/Mines.jsx'
import Atelier from './pages/Atelier.jsx'
import Profil from './pages/Profil.jsx'
import Coulisses from './pages/Coulisses.jsx'

// Le musée 3D (Three.js) est chargé à part : le casino reste léger.
const Musee3D = lazy(() => import('./pages/Musee3D.jsx'))
// La quête (mini-jeux 2D) est elle aussi chargée à la demande.
const Quete = lazy(() => import('./pages/Quete.jsx'))
const QueteOeuvre = lazy(() => import('./pages/QueteOeuvre.jsx'))
const QueteFin = lazy(() => import('./pages/QueteFin.jsx'))
// Le labyrinthe 3D (Three.js), plein écran comme le musée.
const Labyrinthe = lazy(() => import('./pages/Labyrinthe.jsx'))

export default function App() {
  return (
    <Routes>
      {/* Accueil = le musée, en plein écran, hors de la mise en page du casino */}
      <Route
        index
        element={
          <Suspense fallback={<div className="musee3d" />}>
            <Musee3D />
          </Suspense>
        }
      />
      <Route
        path="labyrinthe"
        element={
          <Suspense fallback={<div className="laby" />}>
            <Labyrinthe />
          </Suspense>
        }
      />
      {/* Quête des œuvres vivantes : plein écran, sans menu ni monnaie (on y arrive depuis l'aile du musée) */}
      <Route path="quete" element={<Suspense fallback={<div className="plein-ecran" />}><div className="plein-ecran"><Quete /></div></Suspense>} />
      <Route path="quete/fin" element={<Suspense fallback={<div className="plein-ecran" />}><div className="plein-ecran"><QueteFin /></div></Suspense>} />
      <Route path="quete/:id" element={<Suspense fallback={<div className="plein-ecran" />}><div className="plein-ecran"><QueteOeuvre /></div></Suspense>} />
      <Route path="musee/*" element={<Navigate to="/" replace />} />
      <Route element={<Layout />}>
        <Route path="charte" element={<Charte />} />
        <Route path="salon" element={<Salon />} />
        <Route path="salon/roulette" element={<Roulette />} />
        <Route path="salon/bourse" element={<Bourse />} />
        <Route path="salon/machine" element={<Machine />} />
        <Route path="salon/brevets" element={<BatailleBrevets />} />
        <Route path="salon/gigawatts" element={<Gigawatts />} />
        <Route path="salon/mines" element={<Mines />} />
        <Route path="atelier" element={<Atelier />} />
        <Route path="profil" element={<Profil />} />
        <Route path="coulisses" element={<Coulisses />} />
        <Route path="boutique" element={<Boutique />} />
        <Route path="album" element={<Album />} />
        {/* Toute URL inexistante → Faille Temporelle (machine à sous cachée) */}
        <Route path="*" element={<FailleTemporelle />} />
      </Route>
    </Routes>
  )
}
