"use client";

interface DerivaSceneProps {
  season: "summer_nortada" | "winter_storm" | "drought_calm";
  coastStability: number;
  southImpact: number;
  fishStocks: number;
  esporoesPct: number;
  dunasPct: number;
  recuoPct: number;
  enrocamentoPct: number;
  alimentacaoPct: number;
  pescaPct: number;
  fiscalizacaoPct: number;
}

export function DerivaScene({
  season,
  coastStability,
  southImpact,
  fishStocks,
  esporoesPct,
  dunasPct,
  recuoPct,
  enrocamentoPct,
  alimentacaoPct,
  pescaPct,
  fiscalizacaoPct,
}: DerivaSceneProps) {
  const isSummer = season === "summer_nortada";
  const isStorm = season === "winter_storm";

  const skyTop = isStorm ? "#0b1220" : isSummer ? "#0c2238" : "#1c1917";
  const skyBottom = isStorm ? "#1e293b" : isSummer ? "#102a43" : "#292524";

  // Deslocamento da praia (mais estável = mais larga; crítica = recua)
  const sandWidth = Math.max(25, Math.round((coastStability / 100) * 140));
  const houseShiftX = Math.round((recuoPct / 100) * 75);
  const coastEdgeX = 330 + (140 - sandWidth);

  const visibleFish = Math.max(1, Math.round((fishStocks / 100) * 7));

  const coastBadgeColor =
    coastStability >= 70
      ? "#10b981"
      : coastStability >= 45
      ? "#f59e0b"
      : "#f43f5e";

  const stockBadgeColor =
    fishStocks >= 70 ? "#06b6d4" : fishStocks >= 45 ? "#f59e0b" : "#f43f5e";

  return (
    <div className="relative overflow-hidden rounded-2xl border border-stone-800/90 bg-stone-950 shadow-inner">
      <svg
        viewBox="0 0 900 215"
        preserveAspectRatio="xMidYMax slice"
        className="h-44 w-full sm:h-52 block select-none"
        role="img"
        aria-label="Corte animado do litoral português, deriva norte-sul, upwelling e ZEE"
      >
        <defs>
          <linearGradient id="ds-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="100%" stopColor={skyBottom} />
          </linearGradient>
          <linearGradient id="ds-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isStorm ? "#0369a1" : "#0ea5e9"} stopOpacity="0.8" />
            <stop offset="100%" stopColor="#082f49" stopOpacity="0.98" />
          </linearGradient>
          <linearGradient id="ds-sand" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#d97706" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#b45309" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#44403c" />
          </linearGradient>
        </defs>

        {/* Céu */}
        <rect x="0" y="0" width="900" height="215" fill="url(#ds-sky)" />

        {/* Sol / Nuvens de temporal */}
        {isStorm ? (
          <g fill="#334155" opacity="0.75">
            <ellipse cx="180" cy="38" rx="68" ry="18" />
            <ellipse cx="220" cy="28" rx="44" ry="14" />
            <ellipse cx="520" cy="42" rx="75" ry="18" />
            <ellipse cx="565" cy="30" rx="42" ry="13" />
          </g>
        ) : (
          <g transform="translate(760, 42)">
            <circle r="38" fill="#fbbf24" opacity={isSummer ? 0.14 : 0.2} />
            <circle r={isSummer ? 17 : 20} fill="#fbbf24" opacity="0.9" />
          </g>
        )}

        {/* Setas de Nortada (Verão) */}
        {isSummer && (
          <g stroke="#7dd3fc" strokeWidth="1.8" strokeLinecap="round" opacity="0.7">
            <line x1="80" y1="54" x2="155" y2="54" strokeDasharray="8 6">
              <animate attributeName="stroke-dashoffset" from="14" to="0" dur="1s" repeatCount="indefinite" />
            </line>
            <line x1="190" y1="74" x2="275" y2="74" strokeDasharray="8 6">
              <animate attributeName="stroke-dashoffset" from="14" to="0" dur="1.2s" repeatCount="indefinite" />
            </line>
            <text x="120" y="45" className="fill-sky-300 text-[10px] font-semibold">
              Nortada →
            </text>
          </g>
        )}

        {/* === MAR / ZEE (lado esquerdo) === */}
        <path
          d={
            isStorm
              ? `M 0 120 Q 55 102 110 120 T 220 120 T 330 120 T ${coastEdgeX + 25} 122 L ${coastEdgeX + 25} 215 L 0 215 Z`
              : `M 0 126 Q 55 119 110 126 T 220 126 T 330 126 T ${coastEdgeX + 25} 128 L ${coastEdgeX + 25} 215 L 0 215 Z`
          }
          fill="url(#ds-sea)"
        >
          {isStorm && (
            <animate
              attributeName="d"
              values={`M 0 120 Q 55 102 110 120 T 220 120 T 330 120 T ${coastEdgeX + 25} 122 L ${coastEdgeX + 25} 215 L 0 215 Z;M 0 124 Q 55 138 110 124 T 220 124 T 330 124 T ${coastEdgeX + 25} 126 L ${coastEdgeX + 25} 215 L 0 215 Z;M 0 120 Q 55 102 110 120 T 220 120 T 330 120 T ${coastEdgeX + 25} 122 L ${coastEdgeX + 25} 215 L 0 215 Z`}
              dur="2.4s"
              repeatCount="indefinite"
            />
          )}
        </path>

        {/* === UPWELLING (setas a subir no mar) === */}
        {isSummer && (
          <g stroke="#67e8f9" strokeWidth="2" opacity="0.75">
            {[95, 165, 235].map((x, idx) => (
              <g key={x}>
                <line
                  x1={x}
                  y1="196"
                  x2={x + 12}
                  y2="140"
                  strokeDasharray="6 6"
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    from="12"
                    to="0"
                    dur={`${1.1 + idx * 0.2}s`}
                    repeatCount="indefinite"
                  />
                </line>
                <polygon
                  points={`${x + 12},136 ${x + 7},144 ${x + 16},144`}
                  fill="#67e8f9"
                />
              </g>
            ))}
            <text x="165" y="207" textAnchor="middle" className="fill-cyan-300 text-[10px] font-semibold">
              Upwelling (águas frias + nutrientes)
            </text>
          </g>
        )}

        {/* === RADAR DE FISCALIZAÇÃO ZEE === */}
        {fiscalizacaoPct >= 20 && (
          <g transform="translate(260, 120)" opacity={0.2 + (fiscalizacaoPct / 100) * 0.5}>
            <circle r="38" fill="none" stroke="#818cf8" strokeWidth="1.2" strokeDasharray="4 4">
              <animate attributeName="r" values="20;55" dur="2.5s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.8;0" dur="2.5s" repeatCount="indefinite" />
            </circle>
          </g>
        )}

        {/* === BARCO DE PESCA === */}
        <g transform={`translate(${145 + Math.round((pescaPct / 100) * 40)}, ${isStorm ? 114 : 120})`}>
          <polygon points="-24,0 24,0 16,10 -18,10" fill="#e2e8f0" />
          <rect x="-8" y="-12" width="14" height="12" fill="#f97316" rx="1" />
          <line x1="-14" y1="0" x2="-14" y2="-22" stroke="#cbd5e1" strokeWidth="2" />
          {pescaPct > 0 && (
            <path
              d="M -20 8 Q -35 28 -44 48"
              fill="none"
              stroke="#fb923c"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              opacity="0.7"
            />
          )}
        </g>

        {/* === CARDUMES DE PEIXES === */}
        <g fill="#67e8f9" opacity="0.85">
          {[
            [62, 165],
            [90, 178],
            [125, 162],
            [155, 182],
            [190, 168],
            [225, 180],
            [258, 164],
          ]
            .slice(0, visibleFish)
            .map(([x, y], i) => (
              <g key={i} transform={`translate(${x}, ${y})`}>
                <ellipse cx="0" cy="0" rx="6" ry="3" />
                <polygon points="5,0 10,-3 10,3" />
              </g>
            ))}
        </g>

        {/* === PRAIA / AREIA / DUNAS === */}
        <path
          d={`M ${coastEdgeX} 134 Q ${coastEdgeX + 45} 126 ${coastEdgeX + 95} 122 L 900 122 L 900 215 L ${coastEdgeX - 25} 215 Z`}
          fill="url(#ds-sand)"
        />

        {/* Alimentação artificial (destaque subtil de areia fresca) */}
        {alimentacaoPct >= 30 && (
          <path
            d={`M ${coastEdgeX - 6} 135 Q ${coastEdgeX + 25} 129 ${coastEdgeX + 55} 126`}
            fill="none"
            stroke="#fbbf24"
            strokeWidth="4"
            strokeLinecap="round"
            opacity={0.35 + (alimentacaoPct / 100) * 0.4}
          />
        )}

        {/* === ESPORÃO (obra no mar) === */}
        {esporoesPct >= 20 && (
          <g>
            <rect
              x={coastEdgeX - 28}
              y="120"
              width={26 + Math.round((esporoesPct / 100) * 28)}
              height="10"
              rx="2"
              fill="#78716c"
              stroke="#a8a29e"
              strokeWidth="1"
            />
            {southImpact >= 30 && (
              <text
                x={coastEdgeX - 10}
                y="112"
                textAnchor="middle"
                className="fill-rose-400 text-[9px] font-bold"
              >
                Erosão a sul!
              </text>
            )}
          </g>
        )}

        {/* === ENROCAMENTO / PAREDÃO === */}
        {enrocamentoPct >= 20 && (
          <g fill="#57534e" stroke="#78716c" strokeWidth="1">
            <polygon
              points={`${coastEdgeX + 75},126 ${coastEdgeX + 95},126 ${coastEdgeX + 90},108 ${coastEdgeX + 80},108`}
            />
            <polygon
              points={`${coastEdgeX + 92},126 ${coastEdgeX + 110},126 ${coastEdgeX + 106},110 ${coastEdgeX + 96},110`}
            />
          </g>
        )}

        {/* === REABILITAÇÃO DUNAR (vegetação verde) === */}
        {dunasPct >= 20 && (
          <g fill="#10b981" opacity={0.4 + (dunasPct / 100) * 0.6}>
            {[0, 18, 36, 54, 72].map((dx, i) => (
              <path
                key={i}
                d={`M ${coastEdgeX + 120 + dx} 122 Q ${coastEdgeX + 124 + dx} 106 ${coastEdgeX + 128 + dx} 122`}
              />
            ))}
          </g>
        )}

        {/* === CASAS / URBANIZAÇÃO COSTEIRA (recua com Recuo Programado) === */}
        <g transform={`translate(${640 + houseShiftX}, 122)`}>
          <rect x="0" y="-32" width="28" height="32" fill="#292524" stroke="#78716c" strokeWidth="1" />
          <polygon points="-4,-32 14,-46 32,-32" fill="#9a3412" />
          <rect x="8" y="-22" width="6" height="7" fill="#fbbf24" opacity="0.85" />
          <rect x="38" y="-44" width="32" height="44" fill="#292524" stroke="#a8a29e" strokeWidth="1.2" />
          <rect x="44" y="-34" width="6" height="7" fill="#fbbf24" opacity="0.9" />
          <rect x="56" y="-34" width="6" height="7" fill="#fbbf24" opacity="0.85" />
          <rect x="44" y="-20" width="6" height="7" fill="#fbbf24" opacity="0.8" />
          <rect x="56" y="-20" width="6" height="7" fill="#fbbf24" opacity="0.9" />
          <rect x="80" y="-28" width="24" height="28" fill="#1f1d1b" stroke="#57534e" strokeWidth="1" />
          <rect x="88" y="-19" width="6" height="6" fill="#fbbf24" opacity="0.8" />
        </g>

        {/* Pílulas de estado no rodapé do SVG */}
        <g transform="translate(155, 198)">
          <rect x="-56" y="-11" width="112" height="17" rx="8.5" fill="#0c0a09" stroke={stockBadgeColor} strokeWidth="1" />
          <text x="0" y="1" textAnchor="middle" className="fill-stone-100 text-[10px] font-bold">
            ZEE · Stocks {fishStocks}%
          </text>
        </g>

        <g transform="translate(690, 198)">
          <rect x="-64" y="-11" width="128" height="17" rx="8.5" fill="#0c0a09" stroke={coastBadgeColor} strokeWidth="1" />
          <text x="0" y="1" textAnchor="middle" className="fill-stone-100 text-[10px] font-bold">
            Costa · Estável {coastStability}%
          </text>
        </g>
      </svg>
    </div>
  );
}
