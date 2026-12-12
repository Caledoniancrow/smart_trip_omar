export default function NileScene() {
  return (
    <svg
      viewBox="0 0 640 200"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b4e4b" />
          <stop offset="1" stopColor="#16706a" />
        </linearGradient>
        <linearGradient id="river" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d7f78" />
          <stop offset="1" stopColor="#0a4643" />
        </linearGradient>
        <radialGradient id="halo">
          <stop offset="0" stopColor="#f6c77d" stopOpacity="0.8" />
          <stop offset="1" stopColor="#f6c77d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="200" fill="url(#sky)" />
      <circle cx="520" cy="62" r="70" fill="url(#halo)" className="animate-glow" />
      <circle cx="520" cy="62" r="24" fill="#f2b766" />
      <g className="animate-drift" opacity="0.35" fill="#e9f3ef">
        <ellipse cx="150" cy="40" rx="38" ry="8" />
        <ellipse cx="180" cy="34" rx="22" ry="7" />
        <ellipse cx="360" cy="56" rx="30" ry="6" />
      </g>
      <path d="M300 150 380 70l80 80Z" fill="#d9c79f" />
      <path d="M380 70l80 80h-34Z" fill="#b29a6c" />
      <path d="M430 150 485 95l55 55Z" fill="#cdb98e" />
      <path d="M485 95l55 55h-24Z" fill="#a38c5f" />
      <path d="M250 150 290 110l40 40Z" fill="#c9b487" />
      <path d="M290 110l40 40h-17Z" fill="#9f875a" />
      <path d="M0 150h640v50H0Z" fill="url(#river)" />
      <g
        stroke="#7fc4bb"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.5"
        className="animate-drift"
      >
        <path d="M60 170h40M180 182h60M330 168h30M470 186h50M560 172h40" />
      </g>
      <g fill="#0a3b38">
        <path d="M78 150c2-24 4-38 8-52h4c-2 16-3 30-4 52Z" />
        <path d="M88 100c-14-4-26 0-34 8 12-2 22-2 32-1ZM88 100c12-8 26-8 36-2-12 0-22 1-34 4ZM88 100c-6-10-16-14-28-14 10 4 18 8 26 15ZM88 100c6-10 16-13 26-12-10 3-17 7-25 13Z" />
        <path d="M128 150c1-18 3-28 6-38h3c-2 12-2 22-3 38Z" />
        <path d="M135 113c-10-3-19 0-25 6 9-2 16-2 24-1ZM135 113c9-6 19-6 27-2-9 0-16 1-26 3Z" />
      </g>
      <g
        className="animate-bob"
        style={{ transformOrigin: "200px 160px", transformBox: "fill-box" }}
      >
        <path d="M168 158h64l-10 12h-44Z" fill="#3b2a1d" />
        <path d="M200 156V96" stroke="#3b2a1d" strokeWidth="3" />
        <path d="M202 98c20 18 30 36 32 56h-32Z" fill="#fbf5e8" />
        <path d="M198 108c-12 14-18 28-20 46h20Z" fill="#efe4cc" />
      </g>
    </svg>
  );
}
