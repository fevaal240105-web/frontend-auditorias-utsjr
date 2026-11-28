import React from 'react';

/**
 * Isotipo RaNaLu Labs: rana geométrica minimalista dentro de un anillo con
 * nodos de circuito. Es decorativo: el texto adyacente da el nombre accesible.
 */
export function RaNaLuLogo({ className = '', size = 44 }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      {/* Anillo de marca */}
      <circle cx="32" cy="32" r="27" stroke="#87A83D" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="22" stroke="#A8BB9A" strokeWidth="1" opacity="0.65" />

      {/* Nodos de circuito */}
      <path
        d="M32 5v7M32 52v7M5 32h7M52 32h7M14 14l5 5M45 45l5 5M50 14l-5 5M19 45l-5 5"
        stroke="#87A83D"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="32" cy="5" r="2.4" fill="#87A83D" />
      <circle cx="32" cy="59" r="2.4" fill="#87A83D" />
      <circle cx="5" cy="32" r="2.4" fill="#87A83D" />
      <circle cx="59" cy="32" r="2.4" fill="#87A83D" />

      {/* Rana geométrica */}
      <path
        d="M20 38c0-8 5-14 12-14s12 6 12 14c0 5-5 9-12 9s-12-4-12-9Z"
        fill="#E6E9D7"
      />
      <path d="M18 31 23 26l5 5M36 31l5-5 5 5" stroke="#E6E9D7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="23" cy="31" r="2.1" fill="#1E2119" />
      <circle cx="41" cy="31" r="2.1" fill="#1E2119" />
      <path d="M26 41c2 2 4 3 6 3s4-1 6-3" stroke="#2A2E23" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default RaNaLuLogo;
