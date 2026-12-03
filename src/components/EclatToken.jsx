import { useId } from 'react'

/**
 * Jeton « Éclat de Mémoire » : octogone en laiton brossé (Or Lépine)
 * serti d'un cœur lumineux cyan gravé d'une ampoule.
 */
export default function EclatToken({ size = 28, title = 'Éclat de Mémoire' }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className="eclat" width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={title}>
      <defs>
        <linearGradient id={`laiton-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FDE68A" />
          <stop offset="0.35" stopColor="#F59E0B" />
          <stop offset="0.7" stopColor="#B45309" />
          <stop offset="1" stopColor="#FCD34D" />
        </linearGradient>
        <radialGradient id={`coeur-${id}`}>
          <stop offset="0" stopColor="#E0F2FE" />
          <stop offset="0.55" stopColor="#38BDF8" />
          <stop offset="1" stopColor="#0C4A6E" />
        </radialGradient>
      </defs>
      {/* Octogone extérieur */}
      <polygon points="30,3 70,3 97,30 97,70 70,97 30,97 3,70 3,30" fill={`url(#laiton-${id})`} stroke="#78350F" strokeWidth="2.5" />
      {/* Couronne crantée façon engrenage */}
      <circle cx="50" cy="50" r="34" fill="none" stroke="#92400E" strokeWidth="5" strokeDasharray="4 3" opacity="0.7" />
      <circle cx="50" cy="50" r="29" fill="#451A03" opacity="0.5" />
      {/* Cœur lumineux */}
      <circle className="eclat__coeur" cx="50" cy="50" r="25" fill={`url(#coeur-${id})`} />
      {/* Ampoule gravée */}
      <path
        d="M50 33a11 11 0 0 0-6.5 19.9V58h13v-5.1A11 11 0 0 0 50 33z"
        fill="none"
        stroke="#0B0F17"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M45 62h10M46.5 66h7" stroke="#0B0F17" strokeWidth="3" strokeLinecap="round" />
      <path d="M47 50l3-5 3 5" fill="none" stroke="#0B0F17" strokeWidth="2" />
    </svg>
  )
}
