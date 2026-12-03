import { useId } from 'react'

/**
 * Jeton « Éclat de Mémoire » : octogone or ambré à biseau, cœur au dégradé rouge CGI → prune,
 * gravé d'une ampoule. Le jeton de casino du salon.
 */
export default function EclatToken({ size = 28, title = 'Éclat de Mémoire' }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg
      className="eclat"
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role={title ? 'img' : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <linearGradient id={`or-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFD58A" />
          <stop offset="0.5" stopColor="#F5B041" />
          <stop offset="1" stopColor="#A86A12" />
        </linearGradient>
        <linearGradient id={`coeur-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E31937" />
          <stop offset="1" stopColor="#6E2585" />
        </linearGradient>
      </defs>
      <polygon points="30,3 70,3 97,30 97,70 70,97 30,97 3,70 3,30" fill={`url(#or-${id})`} />
      <polygon points="33,12 67,12 88,33 88,67 67,88 33,88 12,67 12,33" fill="none" stroke="#7A4A08" strokeWidth="2" strokeDasharray="5 4" />
      <circle cx="50" cy="50" r="27" fill={`url(#coeur-${id})`} />
      <path d="M50 33a11 11 0 0 0-6.5 19.9V58h13v-5.1A11 11 0 0 0 50 33z" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinejoin="round" />
      <path d="M45 62h10M46.5 66h7" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
