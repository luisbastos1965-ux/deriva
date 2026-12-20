"use client";

interface DerivaSceneProps {
  season: "summer_nortada" | "winter_storm" | "drought_calm";
  coastStability: number;
  coastLabel?: string;
  costLabel?: string;
  costStatus?: "ok" | "warn" | "danger";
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
  coastLabel,
  costLabel,
  costStatus = "ok",
  southImpact,
  fishStocks,
  esporoesPct,
  dunasPct,
  recuoPct,
  enrocamentoPct,
  alimentacaoPct,
  pescaPct,
}: DerivaSceneProps) {
  const isSummer = season === "summer_nortada";
  const isStorm = season === "winter_storm";
  const isCalm = season === "drought_calm";

  const skyTop = isStorm ? "#090f1d" : isSummer ? "#0c2238" : "#1c1917";
  const skyBottom = isStorm ? "#1e293b" : isSummer ? "#102a43" : "#292524";

  // Bónus visual imediato da alimentação artificial (até +55px de areal)
  const alimentacaoBonus = Math.round((alimentacaoPct / 100) * 55);

  // Deslocamento da praia (mais estável + alimentação = mais larga; crítica = recua)
  const sandWidth = Math.max(
    25,
    Math.min(195, Math.round((coastStability / 100) * 140) + alimentacaoBonus)
  );
  const houseShiftX = Math.round((recuoPct / 100) * 65);
  const coastEdgeX = 330 + (140 - sandWidth);

  const visibleFish = Math.max(1, Math.round((fishStocks / 100) * 7));

  const resolvedCoastLabel =
    coastLabel ??
    (coastStability >= 70
      ? "Estável"
      : coastStability >= 45
      ? "Em recuo"
      : "Crítico");

  const coastBadgeColor =
    coastStability >= 70
      ? "#10b981"
      : coastStability >= 45
      ? "#f59e0b"
      : "#f43f5e";

  const stockBadgeColor =
    fishStocks >= 70 ? "#06b6d4" : fishStocks >= 45 ? "#f59e0b" : "#f43f5e";

  const costBadgeColor =
    costStatus === "ok"
      ? "#10b981"
      : costStatus === "warn"
      ? "#f59e0b"
      : "#f43f5e";

  const seaSurfaceY = isStorm ? 120 : 126;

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
          <linearGradient id="ds-sky-v3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="100%" stopColor={skyBottom} />
          </linearGradient>
          <linearGradient id="ds-sea-v3" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={isStorm ? "#0284c7" : "#0ea5e9"}
              stopOpacity="0.88"
            />
            <stop offset="55%" stopColor="#0369a1" stopOpacity="0.94" />
            <stop offset="100%" stopColor="#041b2d" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="ds-sand-top-v3" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#eab308" stopOpacity="0.85" />
            <stop offset="45%" stopColor="#d97706" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#92400e" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="ds-bedrock-v3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#292524" />
            <stop offset="100%" stopColor="#0c0a09" />
          </linearGradient>
        </defs>

        {/* Céu */}
        <rect x="0" y="0" width="900" height="215" fill="url(#ds-sky-v3)" />

        {/* Sol ou Nuvens de temporal */}
        {isStorm ? (
          <g>
            <g fill="#334155" opacity="0.72">
              <ellipse cx="190" cy="54" rx="68" ry="17" />
              <ellipse cx="228" cy="43" rx="44" ry="13" />
              <ellipse cx="520" cy="56" rx="76" ry="18" />
              <ellipse cx="562" cy="44" rx="42" ry="13" />
            </g>
            {/* Chuva diagonal subtil */}
            <g stroke="#64748b" strokeWidth="1" opacity="0.35">
              {[130, 175, 220, 265, 470, 515, 560, 605].map((x, idx) => (
                <line
                  key={x}
                  x1={x}
                  y1={66 + (idx % 2) * 8}
                  x2={x - 10}
                  y2={106 + (idx % 2) * 8}
                  strokeDasharray="4 6"
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    from="10"
                    to="0"
                    dur={`${0.7 + (idx % 3) * 0.15}s`}
                    repeatCount="indefinite"
                  />
                </line>
              ))}
            </g>
          </g>
        ) : (
          <g transform="translate(765, 48)">
            <circle r="40" fill="#fbbf24" opacity={isSummer ? 0.15 : 0.22} />
            <circle r={isSummer ? 17 : 20} fill="#fbbf24" opacity="0.92" />
          </g>
        )}

        {/* Setas de Nortada (Verão) */}
        {isSummer && (
          <g
            stroke="#7dd3fc"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.75"
          >
            <line x1="80" y1="54" x2="155" y2="54" strokeDasharray="8 6">
              <animate
                attributeName="stroke-dashoffset"
                from="14"
                to="0"
                dur="1s"
                repeatCount="indefinite"
              />
            </line>
            <line x1="190" y1="74" x2="275" y2="74" strokeDasharray="8 6">
              <animate
                attributeName="stroke-dashoffset"
                from="14"
                to="0"
                dur="1.2s"
                repeatCount="indefinite"
              />
            </line>
            <text
              x="120"
              y="45"
              className="fill-sky-300 text-[10px] font-semibold"
            >
              Nortada →
            </text>
          </g>
        )}

        {/* === 1. MAR / ZEE (desenhado PRIMEIRO e estendido até x=560) === */}
        <path
          d={
            isStorm
              ? `M 0 ${seaSurfaceY} Q 55 102 110 ${seaSurfaceY} T 220 ${seaSurfaceY} T 330 ${seaSurfaceY} T 560 ${seaSurfaceY} L 560 215 L 0 215 Z`
              : `M 0 ${seaSurfaceY} Q 55 119 110 ${seaSurfaceY} T 220 ${seaSurfaceY} T 330 ${seaSurfaceY} T 560 ${seaSurfaceY} L 560 215 L 0 215 Z`
          }
          fill="url(#ds-sea-v3)"
        >
          {isStorm && (
            <animate
              attributeName="d"
              values={`M 0 120 Q 55 102 110 120 T 220 120 T 330 120 T 560 120 L 560 215 L 0 215 Z;M 0 124 Q 55 136 110 124 T 220 124 T 330 124 T 560 124 L 560 215 L 0 215 Z;M 0 120 Q 55 102 110 120 T 220 120 T 330 120 T 560 120 L 560 215 L 0 215 Z`}
              dur="2.4s"
              repeatCount="indefinite"
            />
          )}
        </path>

        {/* === 2. COSTA: AREIA + DUNA + SUBSOLO (por cima do mar para tocar sempre) === */}
        <path
          d={`M ${coastEdgeX - 45} 215 Q ${coastEdgeX + 15} 126 ${
            coastEdgeX + 95
          } 120 Q ${coastEdgeX + 150} 116 ${
            coastEdgeX + 210
          } 122 L 900 122 L 900 215 Z`}
          fill="url(#ds-sand-top-v3)"
        />

        {/* Camada de rocha/subsolo abaixo da areia */}
        <path
          d={`M ${coastEdgeX - 45} 215 L ${coastEdgeX - 20} 160 Q ${
            coastEdgeX + 45
          } 148 ${coastEdgeX + 160} 150 L 900 148 L 900 215 Z`}
          fill="url(#ds-bedrock-v3)"
        />
        <line
          x1={coastEdgeX + 20}
          y1="150"
          x2="900"
          y2="148"
          stroke="#57534e"
          strokeWidth="1"
          strokeDasharray="6 6"
          opacity="0.45"
        />

        {/* Linha de espuma / rebentação encostada à rampa da praia */}
        <path
          d={`M ${coastEdgeX + 18} ${seaSurfaceY + 1} Q ${
            coastEdgeX + 28
          } ${seaSurfaceY + 5} ${coastEdgeX + 38} ${seaSurfaceY + 1}`}
          fill="none"
          stroke="#e0f2fe"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.8"
        />

        {/* Separador vertical discreto da ZEE */}
        <line
          x1="315"
          y1="100"
          x2="315"
          y2="188"
          stroke="#38bdf8"
          strokeWidth="1"
          strokeDasharray="3 5"
          opacity="0.28"
        />

        {/* === UPWELLING (Verão / Nortada) === */}
        {isSummer && (
          <g stroke="#67e8f9" strokeWidth="2" opacity="0.8">
            {[95, 165, 235].map((x, idx) => (
              <g key={x}>
                <line
                  x1={x}
                  y1="184"
                  x2={x + 12}
                  y2="138"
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
                  points={`${x + 12},134 ${x + 7},142 ${x + 16},142`}
                  fill="#67e8f9"
                />
              </g>
            ))}
            <text
              x="155"
              y="148"
              textAnchor="middle"
              stroke="none"
              className="fill-cyan-200 text-[9.5px] font-bold"
            >
              Upwelling ativo (Nortada)
            </text>
          </g>
        )}

        {/* === AVISO DE UPWELLING FRACO (Águas Quentes / Calmaria) === */}
        {isCalm && (
          <g>
            <text
              x="155"
              y="150"
              textAnchor="middle"
              className="fill-amber-300/90 text-[9.5px] font-semibold"
            >
              Upwelling fraco · sem Nortada
            </text>
          </g>
        )}

        {/* === BARCO DE PESCA === */}
        <g
          transform={`translate(${
            140 + Math.round((pescaPct / 100) * 40)
          }, ${isStorm ? 114 : 120})`}
        >
          <polygon points="-24,0 24,0 16,10 -18,10" fill="#e2e8f0" />
          <rect x="-8" y="-12" width="14" height="12" fill="#f97316" rx="1" />
          <rect x="-4" y="-9" width="6" height="4" fill="#e0f2fe" rx="0.5" />
          <line
            x1="-14"
            y1="0"
            x2="-14"
            y2="-24"
            stroke="#cbd5e1"
            strokeWidth="2"
          />
          <line
            x1="-14"
            y1="-22"
            x2="8"
            y2="-14"
            stroke="#94a3b8"
            strokeWidth="1.2"
          />
          {pescaPct > 0 && (
            <path
              d="M -20 8 Q -35 28 -44 46"
              fill="none"
              stroke="#fb923c"
              strokeWidth="1.6"
              strokeDasharray="3 3"
              opacity="0.75"
            />
          )}
        </g>

        {/* === CARDUMES DE PEIXES === */}
        <g fill="#67e8f9" opacity="0.88">
          {[
            [62, 162],
            [94, 174],
            [128, 158],
            [162, 176],
            [196, 164],
            [230, 174],
            [264, 160],
          ]
            .slice(0, visibleFish)
            .map(([x, y], i) => (
              <g key={i} transform={`translate(${x}, ${y})`}>
                <ellipse cx="0" cy="0" rx="6" ry="3" />
                <polygon points="5,0 10,-3 10,3" />
              </g>
            ))}
        </g>

        {/* === ESPORÃO (obra transversal com sombra/base) === */}
        {esporoesPct >= 20 && (
          <g>
            <rect
              x={coastEdgeX - 24}
              y="128"
              width={26 + Math.round((esporoesPct / 100) * 28)}
              height="5"
              rx="2"
              fill="#0c0a09"
              opacity="0.55"
            />
            <rect
              x={coastEdgeX - 24}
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

        {/* === ENROCAMENTO / PAREDÃO (com sombra/base) === */}
        {enrocamentoPct >= 20 && (
          <g>
            <ellipse
              cx={coastEdgeX + 92}
              cy="126"
              rx="21"
              ry="3"
              fill="#0c0a09"
              opacity="0.5"
            />
            <g fill="#57534e" stroke="#78716c" strokeWidth="1">
              <polygon
                points={`${coastEdgeX + 75},126 ${coastEdgeX + 95},126 ${
                  coastEdgeX + 90
                },108 ${coastEdgeX + 80},108`}
              />
              <polygon
                points={`${coastEdgeX + 92},126 ${coastEdgeX + 110},126 ${
                  coastEdgeX + 106
                },110 ${coastEdgeX + 96},110`}
              />
            </g>
          </g>
        )}

        {/* === REABILITAÇÃO DUNAR (vegetação verde) === */}
        {dunasPct >= 20 && (
          <g fill="#10b981" opacity={0.45 + (dunasPct / 100) * 0.55}>
            {[0, 18, 36, 54, 72].map((dx, i) => (
              <path
                key={i}
                d={`M ${coastEdgeX + 115 + dx} 122 Q ${
                  coastEdgeX + 119 + dx
                } 105 ${coastEdgeX + 123 + dx} 122`}
              />
            ))}
          </g>
        )}

        {/* === URBANIZAÇÃO COSTEIRA (5 edifícios; recua com Recuo Programado) === */}
        <g transform={`translate(${620 + houseShiftX}, 122)`}>
          <rect
            x="-26"
            y="-26"
            width="20"
            height="26"
            fill="#1f1d1b"
            stroke="#57534e"
            strokeWidth="1"
          />
          <rect
            x="-20"
            y="-18"
            width="5"
            height="5"
            fill="#fbbf24"
            opacity="0.8"
          />

          <rect
            x="0"
            y="-34"
            width="28"
            height="34"
            fill="#292524"
            stroke="#78716c"
            strokeWidth="1"
          />
          <polygon points="-4,-34 14,-48 32,-34" fill="#9a3412" />
          <rect
            x="8"
            y="-23"
            width="6"
            height="7"
            fill="#fbbf24"
            opacity="0.85"
          />

          <rect
            x="34"
            y="-52"
            width="32"
            height="52"
            fill="#292524"
            stroke="#a8a29e"
            strokeWidth="1.2"
          />
          <rect
            x="41"
            y="-42"
            width="6"
            height="7"
            fill="#fbbf24"
            opacity="0.92"
          />
          <rect
            x="53"
            y="-42"
            width="6"
            height="7"
            fill="#fbbf24"
            opacity="0.85"
          />
          <rect
            x="41"
            y="-28"
            width="6"
            height="7"
            fill="#fbbf24"
            opacity="0.8"
          />
          <rect
            x="53"
            y="-28"
            width="6"
            height="7"
            fill="#fbbf24"
            opacity="0.9"
          />
          <rect
            x="41"
            y="-14"
            width="6"
            height="7"
            fill="#fbbf24"
            opacity="0.82"
          />

          <rect
            x="72"
            y="-38"
            width="24"
            height="38"
            fill="#292524"
            stroke="#78716c"
            strokeWidth="1"
          />
          <rect
            x="79"
            y="-28"
            width="5"
            height="6"
            fill="#fbbf24"
            opacity="0.88"
          />
          <rect
            x="87"
            y="-28"
            width="5"
            height="6"
            fill="#fbbf24"
            opacity="0.8"
          />

          <rect
            x="102"
            y="-24"
            width="20"
            height="24"
            fill="#1f1d1b"
            stroke="#57534e"
            strokeWidth="1"
          />
          <rect
            x="108"
            y="-16"
            width="5"
            height="5"
            fill="#fbbf24"
            opacity="0.8"
          />
        </g>

        {/* Pílulas de estado no rodapé do SVG (ZEE · Custo · Costa) */}
        <g transform="translate(155, 198)">
          <rect
            x="-58"
            y="-11"
            width="116"
            height="17"
            rx="8.5"
            fill="#0c0a09"
            stroke={stockBadgeColor}
            strokeWidth="1"
          />
          <text
            x="0"
            y="1"
            textAnchor="middle"
            className="fill-stone-100 text-[10px] font-bold"
          >
            ZEE · Stocks {fishStocks}%
          </text>
        </g>

        {costLabel && (
          <g transform="translate(450, 198)">
            <rect
              x="-56"
              y="-11"
              width="112"
              height="17"
              rx="8.5"
              fill="#0c0a09"
              stroke={costBadgeColor}
              strokeWidth="1"
            />
            <text
              x="0"
              y="1"
              textAnchor="middle"
              className="fill-stone-100 text-[10px] font-bold"
            >
              Custo · {costLabel}
            </text>
          </g>
        )}

        <g transform="translate(700, 198)">
          <rect
            x="-68"
            y="-11"
            width="136"
            height="17"
            rx="8.5"
            fill="#0c0a09"
            stroke={coastBadgeColor}
            strokeWidth="1"
          />
          <text
            x="0"
            y="1"
            textAnchor="middle"
            className="fill-stone-100 text-[10px] font-bold"
          >
            Costa · {resolvedCoastLabel} {coastStability}%
          </text>
        </g>
      </svg>
    </div>
  );
}
