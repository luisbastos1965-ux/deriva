"use client";

import { useEffect, useMemo, useState } from "react";
import { FileText, ShieldCheck, Waves, Wind, Anchor } from "lucide-react";
import { GameHud, HudMetric } from "@/components/shared/GameHud";
import { CurricularTooltip } from "@/components/shared/CurricularTooltip";
import { ReportScreen, ScenarioSummary } from "@/components/shared/ReportScreen";

export function DerivaSim() {
  const [groin, setGroin] = useState(false); // Esporão costeiro
  const [duneProtection, setDuneProtection] = useState(true); // Proteção de dunas
  const [damRetention, setDamRetention] = useState(40); // % sedimentos retidos em barragens
  const [fishingEffort, setFishingEffort] = useState(55); // % esforço de pesca
  const [zeePatrol, setZeePatrol] = useState(false); // Vigilância da ZEE contra pesca ilegal
  const [summerNortada, setSummerNortada] = useState(true); // Upwelling no verão

  const [isRunning, setIsRunning] = useState(true);
  const [tick, setTick] = useState(0);
  const [showReport, setShowReport] = useState(false);

  useEffect(() => {
    if (!isRunning || showReport) return;
    const id = window.setInterval(() => setTick((t) => (t + 1) % 100), 120);
    return () => window.clearInterval(id);
  }, [isRunning, showReport]);

  const sim = useMemo(() => {
    // Variação média da linha de costa (metros/ano equivalente)
    const sedimentLoss = damRetention * 0.14;
    const groinPenaltySouth = groin ? 6 : 0;
    const duneBonus = duneProtection ? 4 : -4;
    const coastDelta = Math.round(duneBonus - sedimentLoss - groinPenaltySouth * 0.5);

    // Biomassa / Stock na plataforma continental estreita
    const upwellingBonus = summerNortada ? 22 : 0;
    const patrolBonus = zeePatrol ? 16 : -10;
    const stockPct = Math.round(
      Math.min(100, Math.max(5, 85 + upwellingBonus + patrolBonus - fishingEffort * 0.85))
    );

    // Orçamento costeiro (receita de pesca/turismo - custos de defesa/vigilância)
    const budget = Math.round(
      fishingEffort * 0.65 +
        (duneProtection ? 10 : 0) -
        (groin ? 18 : 0) -
        (zeePatrol ? 14 : 0) +
        (summerNortada ? 12 : 0)
    );

    const coastStatus: "ok" | "warn" | "danger" =
      coastDelta >= -2 ? "ok" : coastDelta >= -7 ? "warn" : "danger";
    const stockStatus: "ok" | "warn" | "danger" =
      stockPct >= 55 ? "ok" : stockPct >= 30 ? "warn" : "danger";
    const budgetStatus: "ok" | "warn" | "danger" =
      budget >= 20 ? "ok" : budget >= 5 ? "warn" : "danger";

    return { coastDelta, stockPct, budget, coastStatus, stockStatus, budgetStatus };
  }, [groin, duneProtection, damRetention, fishingEffort, zeePatrol, summerNortada]);

  if (showReport) {
    const summary: ScenarioSummary[] = [
      {
        id: "costa-zee",
        title: `Setor Costeiro (${groin ? "Com esporão" : "Sem esporão"})`,
        rockType: summerNortada ? "Verão: Nortada/Upwelling" : "Inverno: Sem Upwelling",
        finalRunoffPct: Math.max(0, Math.min(100, 50 + sim.coastDelta * 3)),
        finalInfiltrationPct: sim.stockPct,
        riskLabel: `${sim.coastDelta >= 0 ? "+" : ""}${sim.coastDelta} m | ${sim.budget} M€`,
      },
    ];
    return (
      <ReportScreen
        gameTitle="DERIVA"
        results={summary}
        onBack={() => setShowReport(false)}
      />
    );
  }

  const metrics: [HudMetric, HudMetric, HudMetric] = [
    {
      label: "Linha de Costa",
      value: `${sim.coastDelta >= 0 ? "+" : ""}${sim.coastDelta} m`,
      status: sim.coastStatus,
    },
    {
      label: "Biomassa / Stock",
      value: `${sim.stockPct}%`,
      status: sim.stockStatus,
    },
    {
      label: "Orçamento",
      value: `${sim.budget} M€`,
      status: sim.budgetStatus,
    },
  ];

  // Desenho dinâmico da praia (com ou sem esporão)
  const northBeachX = groin ? 175 : 155 + sim.coastDelta * 1.6;
  const southBeachX = groin ? 115 : 155 + sim.coastDelta * 1.6;
  const particleY = (tick * 4) % 210;

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col">
      <GameHud
        metrics={metrics}
        isRunning={isRunning}
        onToggleRun={() => setIsRunning((r) => !r)}
        onReset={() => {
          setGroin(false);
          setDuneProtection(true);
          setDamRetention(40);
          setFishingEffort(55);
          setZeePatrol(false);
          setSummerNortada(true);
          setTick(0);
        }}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-4 space-y-4">
        <div className="rounded-2xl border border-stone-800 bg-stone-900/70 p-3.5 text-xs text-stone-300">
          Gere a <CurricularTooltip conceptKey="deriva_ns" />, protege a{" "}
          <CurricularTooltip conceptKey="plataforma_continental" /> e equilibra a{" "}
          <CurricularTooltip conceptKey="zee" /> com{" "}
          <CurricularTooltip conceptKey="quotas_pesca" />.
        </div>

        {/* Simulador Visual da Costa (Deriva N-S + Upwelling) */}
        <div className="overflow-hidden rounded-2xl border border-stone-800 bg-stone-900">
          <svg viewBox="0 0 600 220" className="w-full h-auto block select-none">
            {/* Oceano / ZEE */}
            <rect width="600" height="220" fill="#0c4a6e" fillOpacity="0.65" />

            {/* Plataforma Continental estreita */}
            <rect
              x="120"
              y="0"
              width="120"
              height="220"
              fill="#0284c7"
              fillOpacity="0.3"
            />
            <text x="195" y="20" fill="#bae6fd" fontSize="10">
              Plataforma (20–60 km)
            </text>

            {/* Terra / Praia */}
            <path
              d={`M 0 0 L ${Math.max(85, Math.min(200, northBeachX))} 0 L ${Math.max(
                85,
                Math.min(200, northBeachX)
              )} 105 L ${Math.max(70, Math.min(200, southBeachX))} 115 L ${Math.max(
                70,
                Math.min(200, southBeachX)
              )} 220 L 0 220 Z`}
              fill={duneProtection ? "#d6d3d1" : "#a8a29e"}
            />

            {/* Partículas da Deriva Norte-Sul */}
            {[0, 1, 2, 3].map((i) => {
              const py = (particleY + i * 52) % 210;
              const px = py < 110 ? northBeachX + 10 : southBeachX + 10;
              return (
                <circle key={i} cx={px} cy={py} r="4" fill="#fcd34d" />
              );
            })}

            {/* Esporão Costeiro */}
            {groin && (
              <>
                <rect x="120" y="104" width="76" height="8" rx="2" fill="#f59e0b" />
                <text x="16" y="128" fill="#fb7185" fontSize="10" fontWeight="600">
                  Recuo acelerado a sul!
                </text>
              </>
            )}

            {/* Upwelling / Nortada */}
            {summerNortada && (
              <>
                <path
                  d="M 330 40 L 330 130"
                  stroke="#34d399"
                  strokeWidth="3"
                  strokeDasharray="6 6"
                />
                <text x="342" y="88" fill="#6ee7b7" fontSize="11" fontWeight="600">
                  Upwelling ativo (Nortada)
                </text>
              </>
            )}

            {/* Cardumes / Biomassa */}
            {Array.from({ length: Math.max(1, Math.round(sim.stockPct / 15)) }).map(
              (_, i) => (
                <circle
                  key={`fish-${i}`}
                  cx={280 + (i % 3) * 28}
                  cy={145 + Math.floor(i / 3) * 22}
                  r="5"
                  fill="#38bdf8"
                  fillOpacity="0.85"
                />
              )
            )}

            {/* Vigilância ZEE */}
            {zeePatrol && (
              <rect
                x="410"
                y="120"
                width="160"
                height="75"
                rx="10"
                fill="none"
                stroke="#34d399"
                strokeDasharray="5 5"
                strokeWidth="2"
              />
            )}
            <text x="425" y="160" fill="#e0f2fe" fontSize="10">
              {zeePatrol ? "ZEE Vigiada" : "ZEE sem fiscalização"}
            </text>
          </svg>
        </div>

        {/* Controlos Diretos */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setGroin((v) => !v)}
            className={`flex items-center justify-between rounded-xl border p-3 text-xs transition ${
              groin
                ? "border-amber-500 bg-amber-500/15 text-amber-200"
                : "border-stone-800 bg-stone-900 text-stone-400"
            }`}
          >
            <span className="flex items-center gap-2 font-medium">
              <Waves className="h-4 w-4" />
              Construir Esporão Costeiro
            </span>
            <span className="font-bold">{groin ? "ATIVO" : "OFF"}</span>
          </button>

          <button
            type="button"
            onClick={() => setDuneProtection((v) => !v)}
            className={`flex items-center justify-between rounded-xl border p-3 text-xs transition ${
              duneProtection
                ? "border-emerald-500 bg-emerald-500/15 text-emerald-200"
                : "border-stone-800 bg-stone-900 text-stone-400"
            }`}
          >
            <span className="flex items-center gap-2 font-medium">
              <Waves className="h-4 w-4" />
              Proteção de Sistemas Dunares
            </span>
            <span className="font-bold">{duneProtection ? "ATIVA" : "OFF"}</span>
          </button>

          <button
            type="button"
            onClick={() => setSummerNortada((v) => !v)}
            className={`flex items-center justify-between rounded-xl border p-3 text-xs transition ${
              summerNortada
                ? "border-sky-500 bg-sky-500/15 text-sky-200"
                : "border-stone-800 bg-stone-900 text-stone-400"
            }`}
          >
            <span className="flex items-center gap-2 font-medium">
              <Wind className="h-4 w-4" />
              Estação: <CurricularTooltip conceptKey="nortada" label={summerNortada ? "Verão (Nortada)" : "Inverno"} />
            </span>
            <span className="font-bold">{summerNortada ? "UPWELLING" : "NORMAL"}</span>
          </button>

          <button
            type="button"
            onClick={() => setZeePatrol((v) => !v)}
            className={`flex items-center justify-between rounded-xl border p-3 text-xs transition ${
              zeePatrol
                ? "border-emerald-500 bg-emerald-500/15 text-emerald-200"
                : "border-stone-800 bg-stone-900 text-stone-400"
            }`}
          >
            <span className="flex items-center gap-2 font-medium">
              <ShieldCheck className="h-4 w-4" />
              Fiscalização Naval/Aérea da ZEE
            </span>
            <span className="font-bold">{zeePatrol ? "ATIVA" : "OFF"}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-stone-800 bg-stone-900 p-4">
            <div className="flex justify-between text-xs mb-2">
              <span className="text-stone-300 font-medium">
                Retenção de sedimentos em barragens
              </span>
              <span className="font-bold text-amber-300 tabular-nums">
                {damRetention}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={damRetention}
              onChange={(e) => setDamRetention(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
          </div>

          <div className="rounded-2xl border border-stone-800 bg-stone-900 p-4">
            <div className="flex justify-between text-xs mb-2">
              <span className="flex items-center gap-1.5 text-stone-300 font-medium">
                <Anchor className="h-3.5 w-3.5 text-sky-400" />
                Esforço de pesca (quotas)
              </span>
              <span className="font-bold text-sky-300 tabular-nums">
                {fishingEffort}%
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={fishingEffort}
              onChange={(e) => setFishingEffort(Number(e.target.value))}
              className="w-full accent-sky-400"
            />
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={() => setShowReport(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-stone-950 hover:bg-amber-400 transition"
          >
            <FileText className="h-4 w-4" />
            Concluir & Relatório
          </button>
        </div>
      </main>
    </div>
  );
}
