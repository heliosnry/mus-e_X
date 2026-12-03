import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Accueil from './pages/Accueil.jsx'
import Charte from './pages/Charte.jsx'
import AVenir from './pages/AVenir.jsx'
import Musee from './pages/Musee.jsx'
import Salle from './pages/Salle.jsx'
import Oeuvre from './pages/Oeuvre.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Accueil />} />
        <Route path="charte" element={<Charte />} />
        <Route path="musee" element={<Musee />} />
        <Route path="musee/salle/:salleId" element={<Salle />} />
        <Route path="musee/:id" element={<Oeuvre />} />
        <Route
          path="salon"
          element={<AVenir etape={5} titre="Salon de la Sérendipité" description="Roulette Temporelle à 15 cases et Bourse de l'Innovation (Crash / Cash-out)." />}
        />
        <Route
          path="boutique"
          element={<AVenir etape={4} titre="Boutique des Capsules" description="Capsules Archives, Horizon et Sérendipité, ouverture avec retournement 3D." />}
        />
        <Route
          path="album"
          element={<AVenir etape={4} titre="Album d'Archiviste" description="Cartes 01/20 à 20/20 et cartes secrètes 21/20 à 25/20." />}
        />
        {/* Toute URL inexistante → future « Faille Temporelle » (machine à sous, étape 7) */}
        <Route
          path="*"
          element={<AVenir etape={7} titre="404 — Faille Temporelle" description="Cette page n'existe dans aucune décennie… La machine à sous arrive bientôt." />}
        />
      </Route>
    </Routes>
  )
}
