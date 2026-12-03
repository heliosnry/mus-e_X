import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Accueil from './pages/Accueil.jsx'
import Charte from './pages/Charte.jsx'
import AVenir from './pages/AVenir.jsx'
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

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Accueil />} />
        <Route path="charte" element={<Charte />} />
        <Route
          path="musee/*"
          element={<AVenir titre="Le Musée" description="Expositions 2006–2046, lecture des œuvres et mini-quiz par salle : bientôt." />}
        />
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
