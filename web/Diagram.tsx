// Small, self-contained vector diagrams for the ten scenarios.
const paths = [
  [
    'M7 10H48V48H7Z M7 22H48 M7 35H48 M21 10V48 M36 10V48',
    'M57 18H75 M69 12L75 18 69 24 M58 36L64 42 76 29',
  ],
  ['M8 30H69 M58 21L69 30 58 39', 'M48 8H27C1 8 1 52 27 52H48 M42 3L49 8 42 14'],
  [
    'M10 8H49V50H10Z M18 18H40 M18 26H33 M18 34H28',
    'M65 33A14 14 0 1 1 37 33A14 14 0 0 1 65 33 M61 43L73 55',
  ],
  ['M8 48V10 M8 48H77 M15 22L30 32 48 19 64 26 76 16', 'M15 36L30 28 48 38 64 12 76 7'],
  ['M12 10L69 46 M12 30L69 10 M12 49L69 29', 'M12 10H68 M12 30H68 M12 49H68'],
  [
    'M3 46L15 32 27 37 39 14 50 41 63 10 77 27',
    'M3 39L15 35 27 36 39 25 50 35 63 24 77 27 M3 24H77',
  ],
  [
    'M6 30H35C46 30 39 11 53 11H72 M35 30C46 30 39 48 53 48H72',
    'M65 5L72 11 65 17 M65 42L72 48 65 54',
  ],
  ['M5 11H30 M31 23H49 M32 36H62 M62 49H77', 'M30 11V36 M62 36V49'],
  ['M40 4L65 13V29C65 42 51 51 40 56C29 51 15 42 15 29V13Z', 'M29 29L37 37 53 20'],
  [
    'M9 10H32V49H9Z M48 10H71V49H48Z M14 18H26 M53 18H65',
    'M24 29H55 M51 24L56 29 51 34 M24 40H55 M29 35L24 40 29 45',
  ],
]
export function Diagram({ i }: { i: number }) {
  return (
    <svg className="mini" viewBox="0 0 82 60" aria-hidden="true">
      {paths[i].map((s, j) => (
        <path
          key={j}
          d={s}
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={i === 7 && !j ? 5 : 2.4}
          opacity={i === 4 && j ? 0.25 : 1}
        />
      ))}
      {i === 4 &&
        [10, 30, 49].flatMap((y) =>
          [12, 69].map((x) => <circle key={x + '-' + y} cx={x} cy={y} r="4" fill="currentColor" />),
        )}
    </svg>
  )
}
export function Stack() {
  return (
    <svg className="stack" viewBox="0 0 440 204" aria-hidden="true">
      <defs>
        <pattern id="dot" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1" fill="#a5aaa3" opacity=".6" />
        </pattern>
        <pattern
          id="hatch"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(22)"
        >
          <path d="M0 0V6" stroke="#37443d" opacity=".45" strokeWidth="1.5" />
        </pattern>
      </defs>
      <rect width="440" height="204" fill="url(#dot)" />
      <g fill="none" stroke="#737c73" strokeDasharray="4 5">
        <path d="M15 104L211 195 422 97 M15 139L210 49 422 148 M82 51V135 M336 51V135 M210 110V198" />
      </g>
      {[87, 47, 7].map((y, k) => (
        <g
          key={k}
          transform={'translate(84 ' + y + ')'}
          stroke="#23312b"
          strokeLinejoin="round"
          strokeWidth="1.45"
        >
          <path d="M0 49L126 0 252 49 126 101Z" fill={['#d3d9d0', '#fffef8', '#ff6738'][k]} />
          <path d="M0 49L126 101 252 49V57L126 110 0 57Z" fill={k === 2 ? '#ed4d20' : '#fafaf4'} />
          <path d="M126 101V110L252 57V49Z" fill="#20332c" />
          {k === 0 && <path d="M0 49L126 0 252 49 126 101Z" fill="url(#hatch)" />}
          {k === 2 && (
            <g transform="matrix(1 .4 -1 .4 126 8)" fill="#fff5e6" stroke="none">
              <path d="M20 20H82V34H36V49H72V62H36V83H20Z" />
              <path d="M49 72H85V84H49Z" />
            </g>
          )}
        </g>
      ))}
      <g stroke="#526058" fill="none">
        <path d="M297 29H380V15 M306 102H383 M104 156H35V178" />
        <circle cx="297" cy="29" r="2.2" />
        <circle cx="306" cy="102" r="2.2" />
        <circle cx="104" cy="156" r="2.2" />
      </g>
      <g fontFamily="monospace" fontSize="10" fill="#34443a">
        <text x="387" y="18">
          UI
        </text>
        <text x="389" y="106">
          API
        </text>
        <text x="16" y="191">
          SQL
        </text>
      </g>
    </svg>
  )
}
