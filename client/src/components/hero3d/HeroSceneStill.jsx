/**
 * HeroSceneStill - Static 2D SVG fallback if WebGL/3D fails or user prefers still view
 */
export default function HeroSceneStill() {
  return (
    <div className="w-full h-full flex items-center justify-center p-2 select-none">
      <svg
        viewBox="0 0 680 320"
        className="w-full h-full max-h-[360px]"
        role="img"
        aria-label="Electricity tower, smart meter, two-storey house, and municipal water tower"
      >
        {/* Electricity Tower (Left) */}
        <g stroke="#526071" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M85 285 L110 70 L135 285" />
          <path d="M92 225 L128 225 M98 170 L122 170 M103 120 L117 120" />
          <path d="M92 225 L122 170 M128 225 L98 170 M98 170 L117 120 M122 170 L103 120" strokeWidth="2" />
          <line x1="72" y1="150" x2="148" y2="150" strokeWidth="4" />
          <line x1="65" y1="118" x2="155" y2="118" strokeWidth="4" />
          <line x1="78" y1="88" x2="142" y2="88" strokeWidth="4" />
        </g>
        {[76, 144, 69, 151, 82, 138].map((x, i) => (
          <circle key={i} cx={x} cy={i < 2 ? 156 : i < 4 ? 124 : 94} r="4.5" fill="#FF9500" />
        ))}

        {/* House (Center) */}
        <rect x="270" y="182" width="140" height="54" rx="4" fill="#272E38" stroke="#475569" strokeWidth="1.5" />
        <rect x="276" y="132" width="128" height="50" rx="4" fill="#2C3440" stroke="#475569" strokeWidth="1.5" />
        <rect x="264" y="124" width="152" height="9" rx="3" fill="#1A1F26" />
        <rect x="294" y="145" width="36" height="22" rx="2" fill="#FF9500" fillOpacity="0.9" />
        <rect x="350" y="145" width="36" height="22" rx="2" fill="#FF9500" fillOpacity="0.9" />
        <rect x="340" y="197" width="48" height="24" rx="2" fill="#FF9500" fillOpacity="0.85" />
        <rect x="290" y="197" width="24" height="39" rx="2" fill="#14181F" />

        {/* Smart Meter */}
        <rect x="294" y="242" width="92" height="50" rx="6" fill="#151920" stroke="#00E87A" strokeOpacity="0.4" strokeWidth="1.5" />
        <text x="340" y="264" textAnchor="middle" fill="#FF9500" fontSize="12" fontFamily="monospace" fontWeight="700">620 kWh</text>
        <text x="340" y="281" textAnchor="middle" fill="#38BDF8" fontSize="12" fontFamily="monospace" fontWeight="700">8,450 L</text>

        {/* Water Tower (Right) */}
        <line x1="538" y1="285" x2="548" y2="140" stroke="#374151" strokeWidth="6.5" strokeLinecap="round" />
        <line x1="602" y1="285" x2="592" y2="140" stroke="#374151" strokeWidth="6.5" strokeLinecap="round" />
        <line x1="570" y1="285" x2="570" y2="140" stroke="#0284C7" strokeWidth="7.5" />
        <line x1="541" y1="232" x2="599" y2="232" stroke="#2D3542" strokeWidth="4" />
        <line x1="545" y1="185" x2="595" y2="185" stroke="#2D3542" strokeWidth="4" />
        <rect x="518" y="132" width="104" height="8" rx="3" fill="#272E38" />
        <path d="M528 74 A42 26 0 0 1 612 74 Z" fill="#272E38" />
        <rect x="528" y="74" width="84" height="58" rx="4" fill="#333B47" />
        <rect x="538" y="88" width="64" height="40" rx="2" fill="#38BDF8" fillOpacity="0.9" />

        {/* Cable & Pipe */}
        <path d="M144 156 Q 195 268 294 267" fill="none" stroke="#FF9500" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M570 220 Q 505 268 386 267" fill="none" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
      </svg>
    </div>
  );
}
