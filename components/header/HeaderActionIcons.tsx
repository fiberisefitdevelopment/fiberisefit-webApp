type IconProps = { className?: string }

export function AccountAvatar({ authenticated = false }: { authenticated?: boolean }) {
  return (
    <span
      className={`relative flex h-8 w-8 items-center justify-center rounded-full ${
        authenticated
          ? 'bg-[#E4DDD0] ring-2 ring-[#C4A35A] ring-offset-1 ring-offset-white'
          : 'bg-[#E4DDD0]'
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-[17px] w-[17px] text-[#1a1a1a]" aria-hidden fill="none">
        <circle cx="12" cy="8.2" r="3.15" stroke="currentColor" strokeWidth="1.7" />
        <path
          d="M5.6 18.4c.7-3.05 3.15-4.7 6.4-4.7s5.7 1.65 6.4 4.7"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}

export function AccountBoltIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg viewBox="20 18 274 308" className={className} aria-hidden fill="none">
      <path
        fill="#122232"
        d="M36.83 301.35C40.91 298.72 42 294.21 42.04 279.78C42.06 272.21 42.65 264.14 43.41 261C48.45 240.32 62.2 223.35 81.5 213.97C91.49 209.11 99.9 206.93 111.67 206.12L120.84 205.5L127.89 195.79C131.77 190.45 134.53 185.83 134.02 185.51C133.51 185.2 128.18 184.67 122.17 184.33C108.28 183.57 96.84 185.12 81.18 189.89C73.01 192.38 57.29 202.23 47.8 210.8C42.61 215.49 33.92 227.22 29.84 235.03C22.28 249.54 20 260.19 20 281.03C20 298.22 20.53 300 26.38 302.59C29.79 304.1 33.22 303.69 36.83 301.35Z"
      />
      <path
        fill="#122232"
        d="M287.99 302.51C293.48 299.67 294 297.91 294 282.2C294 255.94 287.3 238.81 272.04 226.03L267.14 221.93L262.72 226.72C260.28 229.35 256.83 233.18 255.05 235.24L251.82 238.97L256.66 244.41C266.09 254.99 269.71 265.07 270.66 283.5C271.4 297.67 271.91 299.36 276.23 302C280.13 304.38 284.05 304.55 287.99 302.51Z"
      />
      <path
        fill="#122232"
        d="M146.5 170.78C155.1 158.47 155.08 159.47 146.73 157.49C128.95 153.29 114.43 142.26 107.68 127.84C102.02 115.77 101.49 113.43 101.59 101C101.69 88.7 103.55 81.74 109.41 71.74C116.6 59.47 130.64 48.99 145.18 45.05C151.34 43.38 170.99 44.11 176.77 46.22C187.23 50.04 198.94 59.3 204.77 68.35C208.4 73.97 209.21 75.57 211.93 82.29C213.21 85.47 214.62 87.95 215.06 87.79C216.58 87.23 229.97 71.49 229.99 70.24C230.01 68.16 225.88 59.87 221.91 54C208.74 34.57 183.33 21.04 160 21.04C154.27 21.04 140.88 23.39 134.46 25.53C114.94 32.03 94.95 50.12 86.19 69.21C70.4 103.61 82.13 146.34 113.13 167.31C122.16 173.43 132.4 177.78 138 177.87C141.23 177.93 141.88 177.39 146.5 170.78Z"
      />
      <path
        fill="#FDAA00"
        d="M157.88 318.25C159.48 316.74 165.22 310.55 170.63 304.5C176.05 298.45 180.71 293.27 180.99 293C181.27 292.73 185.78 287.78 191 282.01C196.22 276.24 200.95 271.03 201.5 270.42C202.05 269.82 212.62 258.14 225 244.47C237.38 230.8 257.06 209.09 268.75 196.22C285.99 177.24 290 172.29 290 169.97C290 168.4 289.5 166.81 288.9 166.44C288.29 166.06 276.67 165.84 263.07 165.93C239.91 166.09 238.19 165.98 235.94 164.15C233.62 162.28 233.58 162.02 234.83 157.35C235.54 154.68 239.28 143.5 243.15 132.5C247.01 121.5 251.97 107.33 254.16 101C256.36 94.67 259.46 85.9 261.05 81.49C265.13 70.24 265.53 67.67 263.52 65.66C259.56 61.71 256.96 63.71 238.39 85C215.25 111.53 188.04 143.7 171.99 163.5C168.42 167.9 164.76 172.4 163.84 173.5C151.18 188.67 137 207.65 137 209.41C137 213.8 138.12 214 163.12 214C176.16 214 187.55 214.27 188.42 214.61C190.65 215.46 190.39 218.07 187.42 224.72C183.92 232.54 155 304.81 154.99 305.75C154.99 306.16 154.36 307.71 153.59 309.18C151.35 313.47 150.68 317.91 152.03 319.54C153.72 321.58 154.55 321.39 157.88 318.25Z"
      />
    </svg>
  )
}

export function HeartOutlineIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        d="M12 20.15S4.4 15.2 4.4 9.85A4.35 4.35 0 0 1 12 7.4a4.35 4.35 0 0 1 7.6 2.45c0 5.35-7.6 10.3-7.6 10.3Z"
        fill="currentColor"
        fillOpacity={className.includes('fill-current') ? 1 : 0}
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function SearchOutlineIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none">
      <circle cx="10.75" cy="10.75" r="6.1" stroke="currentColor" strokeWidth="1.65" />
      <path d="M15.4 15.4 20.2 20.2" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    </svg>
  )
}

export function HeaderBagIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none">
      <path
        d="M7 8.2h10l.6 11.05H6.4L7 8.2Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M9.2 8.2V6.85a2.8 2.8 0 0 1 5.6 0V8.2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function CartOutlineIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none">
      <path
        d="M3.4 5.2h1.85l.55 1.65m0 0 1.35 6.55h10.3l1.85-6.55H5.8Z"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx="9.35" cy="18.35" r="1.35" stroke="currentColor" strokeWidth="1.55" />
      <circle cx="16.85" cy="18.35" r="1.35" stroke="currentColor" strokeWidth="1.55" />
    </svg>
  )
}
