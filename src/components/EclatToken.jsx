/**
 * Jeton « Éclat de Mémoire » : octogone de laiton au trait fin, gravé d'une ampoule.
 * DA « Galerie & Maison » : ni dégradé ni lueur, seulement des filets.
 */
export default function EclatToken({ size = 28, title = 'Éclat de Mémoire' }) {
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
      {/* Octogone extérieur et filet intérieur */}
      <polygon points="30,4 70,4 96,30 96,70 70,96 30,96 4,70 4,30" fill="#F9F8F6" stroke="#9A8468" strokeWidth="4" />
      <polygon points="33,13 67,13 87,33 87,67 67,87 33,87 13,67 13,33" fill="none" stroke="#9A8468" strokeWidth="1.5" />
      {/* Ampoule gravée */}
      <path
        d="M50 30a12 12 0 0 0-7 21.7V57h14v-5.3A12 12 0 0 0 50 30z"
        fill="none"
        stroke="#121212"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M44.5 62h11M46 67h8" stroke="#121212" strokeWidth="2.5" strokeLinecap="square" />
    </svg>
  )
}
