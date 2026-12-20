"use client";

import { useEffect, useMemo, useState } from "react";
import {
  FileText,
  Waves,
  ShieldAlert,
  Trees,
  Home,
  Shovel,
  Anchor,
  Fish,
  Radar,
  Trophy,
  Target,
  SlidersHorizontal,
  CheckCircle2,
  Circle,
  ArrowRight,
  Lightbulb,
  AlertTriangle,
  BookOpen,
  X,
  Wind,
} from "lucide-react";
import { GameHud, HudMetric } from "@/components/shared/GameHud";
import { CurricularTooltip } from "@/components/shared/CurricularTooltip";
import { ReportScreen, ScenarioSummary } from "@/components/shared/ReportScreen";
import { TitleScreen } from "@/components/shared/TitleScreen";
import { DerivaScene } from "@/components/game/DerivaScene";
import { MB1_T3_GLOSSARY } from "@/lib/glossary";

type SeasonMode = "summer_nortada" | "winter_storm" | "drought_calm";

type MissionId =
  | "erosao"
  | "domino"
  | "dunas"
  | "zee_upwelling"
  | "litoral_2050"
  | "sandbox";

const MISSION_IDS: MissionId[] = [
  "erosao",
  "domino",
  "dunas",
  "zee_upwelling",
  "litoral_2050",
];

const SHORT_LABELS: Record<MissionId, string> = {
  erosao: "1. Erosão",
  domino: "2. Dominó",
  dunas: "3. Dunas",
  zee_upwelling: "4. ZEE & Pesca",
  litoral_2050: "5. 2050",
  sandbox: "Livre",
};

interface LeverConfig {
  id: string;
  name: string;
  shortName: string;
  tag: string;
  group: "coast" | "marine";
  conceptKey: keyof typeof MB1_T3_GLOSSARY;
  costPer100: number;
  coastEffect: number;
  southImpact: number;
}

const LEVERS: LeverConfig[] = [
  {
    id: "alimentacao",
    name: "Alimentação Artificial de Praias",
    shortName: "Alimentação",
    tag: "Repõe areia · Custo elevado",
    group: "coast",
    conceptKey: "alimentacao_artificial",
    costPer100: 38,
    coastEffect: 42,
    southImpact: 0,
  },
  {
    id: "esporoes",
    name: "Esporões / Molhes",
    shortName: "Esporões",
    tag: "Retém a norte · Erode a sul",
    group: "coast",
    conceptKey: "esporao",
    costPer100: 26,
    coastEffect: 36,
    southImpact: 48,
  },
  {
    id: "enrocamento",
    name: "Enrocamento / Paredão",
    shortName: "Enrocamento",
    tag: "Protege casas · Perde praia",
    group: "coast",
    conceptKey: "deriva_litoral",
    costPer100: 28,
    coastEffect: 30,
    southImpact: 24,
  },
  {
    id: "dunas",
    name: "Reabilitação Dunar",
    shortName: "Dunas",
    tag: "Solução natural · Lento em temporal",
    group: "coast",
    conceptKey: "reabilitacao_dunar",
    costPer100: 14,
    coastEffect: 24,
    southImpact: 0,
  },
  {
    id: "recuo",
    name: "Recuo Programado (POOC)",
    shortName: "Recuo",
    tag: "Reduz risco futuro · Custo social",
    group: "coast",
    conceptKey: "recuo_programado",
    costPer100: 22,
    coastEffect: 26,
    southImpact: 0,
  },
  {
    id: "pesca_esforco",
    name: "Esforço de Pesca (Quotas)",
    shortName: "Pesca",
    tag: "Rendimento económico vs. Stocks",
    group: "marine",
    conceptKey: "pesca_sustentavel",
    costPer100: 10,
    coastEffect: 0,
    southImpact: 0,
  },
  {
    id: "fiscalizacao_zee",
    name: "Fiscalização & Reserva Marinha (ZEE)",
    shortName: "Fiscalização ZEE",
    tag: "Protege stocks · Combate pesca ilegal",
    group: "marine",
    conceptKey: "zee",
    costPer100: 24,
    coastEffect: 0,
    southImpact: 0,
  },
];

const SEASON_INFO: Record<
  SeasonMode,
  { label: string; waveStress: number; upwellingBoost: number; desc: string }
> = {
  summer_nortada: {
    label: "Verão (Nortada)",
    waveStress: 20,
    upwellingBoost: 30,
    desc: "Ondulação calma e vento de norte (upwelling ativo: mais nutrientes para sardinha e carapau).",
  },
  winter_storm: {
    label: "Temporal de Inverno",
    waveStress: 60,
    upwellingBoost: 0,
    desc: "Agitação marítima extrema — forte recuo de praias e menor eficiência dunar.",
  },
  drought_calm: {
    label: "Águas Quentes / Calmaria",
    waveStress: 28,
    upwellingBoost: -15,
    desc: "Pouca Nortada — upwelling fraco e stocks marinhos (ex.: sardinha e carapau) mais sensíveis à pesca.",
  },
};

interface MissionConfig {
  id: MissionId;
  step?: string;
  label: string;
  context: string;
  hint: string;
  synthesis: string;
  season: SeasonMode;
  initialLevels: Record<string, number>;
  nextId?: MissionId;
}

const MISSIONS: MissionConfig[] = [
  {
    id: "erosao",
    step: "1/5",
    label: "Ameaça na Frente Urbana",
    context:
      "Aproxima-se um temporal de inverno (como no Furadouro ou em Espinho). Mantém a costa ≥ 70% sem deixar o custo ficar Proibitivo.",
    hint: "Combina Alimentação Artificial moderada, Enrocamento ou Dunas em vez de pôr todas as obras pesadas a 100%.",
    synthesis:
      "Em temporais de inverno, nenhuma medida isolada resolve tudo com custo baixo — é preciso combinar proteção física e gestão.",
    season: "winter_storm",
    initialLevels: {
      alimentacao: 10,
      esporoes: 20,
      enrocamento: 10,
      dunas: 20,
      recuo: 0,
      pesca_esforco: 50,
      fiscalizacao_zee: 40,
    },
    nextId: "domino",
  },
  {
    id: "domino",
    step: "2/5",
    label: "O Efeito Dominó a Sul",
    context:
      "Tal como acontece a sul dos esporões de Espinho e Cortegaça, travar a areia a norte erode a sul. Mantém Costa ≥ 65% e reduz o Impacto a Sul para ≤ 20%.",
    hint: "Baixa os Esporões (para 0%–20%) e compensa com Alimentação Artificial, Reabilitação Dunar ou Recuo Programado.",
    synthesis:
      "A deriva litoral norte–sul faz com que travar a areia num troço (barlamar) agrave a erosão nas praias vizinhas a sul (sotamar).",
    season: "winter_storm",
    initialLevels: {
      alimentacao: 10,
      esporoes: 90,
      enrocamento: 60,
      dunas: 10,
      recuo: 0,
      pesca_esforco: 50,
      fiscalizacao_zee: 40,
    },
    nextId: "dunas",
  },
  {
    id: "dunas",
    step: "3/5",
    label: "Dunas Vivas",
    context:
      "Aproveita o Verão para estabilizar a costa (≥ 70%) usando soluções naturais, com Impacto a Sul ≤ 10% e Custo Acessível.",
    hint: "Coloca Reabilitação Dunar perto de 100%, junta Recuo Programado se necessário e evita Esporões.",
    synthesis:
      "As soluções baseadas na natureza (dunas vegetadas e passadiços) são baratas, sustentáveis e não prejudicam a deriva litoral.",
    season: "summer_nortada",
    initialLevels: {
      alimentacao: 40,
      esporoes: 40,
      enrocamento: 20,
      dunas: 10,
      recuo: 0,
      pesca_esforco: 50,
      fiscalizacao_zee: 40,
    },
    nextId: "zee_upwelling",
  },
  {
    id: "zee_upwelling",
    step: "4/5",
    label: "ZEE, Upwelling & Pesca",
    context:
      "Ao largo de Peniche e da costa ocidental, sem Nortada (upwelling fraco), os stocks de sardinha e carapau estão em risco. Garante Stocks ≥ 70% e Fiscalização ≥ 60%.",
    hint: "Reduz o Esforço de Pesca (quotas) para 30%–40% e reforça a Fiscalização da ZEE para 60%–80%.",
    synthesis:
      "Quando o upwelling enfraquece, há menos nutrientes e menor renovação de peixe. Quotas de pesca e vigilância na ZEE evitam a sobrepesca.",
    season: "drought_calm",
    initialLevels: {
      alimentacao: 20,
      esporoes: 0,
      enrocamento: 10,
      dunas: 80,
      recuo: 30,
      pesca_esforco: 90,
      fiscalizacao_zee: 10,
    },
    nextId: "litoral_2050",
  },
  {
    id: "litoral_2050",
    step: "5/5",
    label: "Litoral & Mar 2050",
    context:
      "Equilíbrio total em temporal: Costa ≥ 70%, Impacto a Sul ≤ 15%, Stocks Marinhos ≥ 70% e Custo Acessível/Moderado.",
    hint: "Aposta em Dunas + Recuo Programado + Alimentação leve, mantém Esporões baixos e equilibra Pesca com Fiscalização da ZEE.",
    synthesis:
      "A gestão integrada da zona costeira e da ZEE exige articular ordenamento do território, proteção natural e exploração sustentável do mar.",
    season: "winter_storm",
    initialLevels: {
      alimentacao: 20,
      esporoes: 60,
      enrocamento: 40,
      dunas: 20,
      recuo: 0,
      pesca_esforco: 80,
      fiscalizacao_zee: 20,
    },
    nextId: "sandbox",
  },
  {
    id: "sandbox",
    label: "Modo Livre",
    context:
      "Alterna entre Verão (Nortada), Temporal de Inverno e Calmaria para testar obras costeiras, deriva norte–sul e gestão da pesca na ZEE.",
    hint: "Testa mudar de Verão (Nortada) para Águas Quentes e observa o efeito imediato do upwelling nos stocks marinhos.",
    synthesis:
      "No litoral e no mar portugueses, proteger uma praia ou pescar mais sem limites tem sempre consequências noutros troços ou nos stocks futuros.",
    season: "summer_nortada",
    initialLevels: {
      alimentacao: 30,
      esporoes: 0,
      enrocamento: 10,
      dunas: 80,
      recuo: 40,
      pesca_esforco: 50,
      fiscalizacao_zee: 60,
    },
  },
];

interface GoalCheck {
  label: string;
  done: boolean;
}

function playSuccessChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08);
      gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + i * 0.08 + 0.35
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.08);
      osc.stop(ctx.currentTime + i * 0.08 + 0.36);
    });
  } catch {
    // Sem suporte ou áudio bloqueado
  }
}

export function DerivaSim() {
  const [started, setStarted] = useState(false);
  const [missionId, setMissionId] = useState<MissionId>("erosao");
  const [season, setSeason] = useState<SeasonMode>(MISSIONS[0].season);
  const [levels, setLevels] = useState<Record<string, number>>(
    MISSIONS[0].initialLevels
  );
  const [showHint, setShowHint] = useState(false);
  const [showGlossary, setShowGlossary] = useState(false);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [holdProgress, setHoldProgress] = useState(0);

  const [isRunning, setIsRunning] = useState(true);
  const [showReport, setShowReport] = useState(false);

  const activeMission =
    MISSIONS.find((m) => m.id === missionId) ?? MISSIONS[0];

  const selectMission = (id: MissionId) => {
    const cfg = MISSIONS.find((m) => m.id === id) ?? MISSIONS[0];
    setMissionId(id);
    setSeason(cfg.season);
    setLevels({ ...cfg.initialLevels });
    setShowHint(false);
    setHoldProgress(0);
  };

  const setLevel = (id: string, val: number) => {
    setLevels((prev) => ({
      ...prev,
      [id]: Math.max(0, Math.min(100, val)),
    }));
  };

  const sim = useMemo(() => {
    const info = SEASON_INFO[season];
    let coastGain = 0;
    let southImpactSum = 0;
    let totalCost = 0;

    LEVERS.forEach((l) => {
      const pct = levels[l.id] ?? 0;
      let eff = l.coastEffect;
      if (l.id === "dunas" && season === "winter_storm") {
        eff *= 0.65;
      }
      coastGain += eff * (pct / 100);
      southImpactSum += l.southImpact * (pct / 100);
      totalCost += l.costPer100 * (pct / 100);
    });

    const coastStability = Math.max(
      0,
      Math.min(100, Math.round(75 - info.waveStress + coastGain))
    );
    const southImpact = Math.max(0, Math.min(100, Math.round(southImpactSum)));
    totalCost = Math.round(totalCost);

    const fishing = levels.pesca_esforco ?? 0;
    const enforcement = levels.fiscalizacao_zee ?? 0;
    const fishStocks = Math.max(
      0,
      Math.min(
        100,
        Math.round(68 + info.upwellingBoost + enforcement * 0.35 - fishing * 0.65)
      )
    );

    const coastLabel =
      coastStability >= 70
        ? "Estável"
        : coastStability >= 45
        ? "Em recuo"
        : "Crítico";
    const coastStatus: "ok" | "warn" | "danger" =
      coastStability >= 70 ? "ok" : coastStability >= 45 ? "warn" : "danger";

    const costLabel =
      totalCost <= 65 ? "Acessível" : totalCost <= 95 ? "Caro" : "Proibitivo";
    const costStatus: "ok" | "warn" | "danger" =
      totalCost <= 65 ? "ok" : totalCost <= 95 ? "warn" : "danger";

    const southLabel =
      southImpact <= 20 ? "Baixo" : southImpact <= 45 ? "Moderado" : "Elevado";
    const southStatus: "ok" | "warn" | "danger" =
      southImpact <= 20 ? "ok" : southImpact <= 45 ? "warn" : "danger";

    let checks: GoalCheck[] = [];
    if (missionId === "erosao") {
      checks = [
        {
          label: `Costa ≥ 70% (${coastStability}%)`,
          done: coastStability >= 70,
        },
        { label: `Custo não Proibitivo (${costLabel})`, done: totalCost <= 95 },
      ];
    } else if (missionId === "domino") {
      checks = [
        {
          label: `Costa ≥ 65% (${coastStability}%)`,
          done: coastStability >= 65,
        },
        {
          label: `Impacto a Sul ≤ 20% (${southImpact}%)`,
          done: southImpact <= 20,
        },
      ];
    } else if (missionId === "dunas") {
      checks = [
        {
          label: `Dunas ≥ 80% (${levels.dunas ?? 0}%)`,
          done: (levels.dunas ?? 0) >= 80,
        },
        {
          label: `Costa ≥ 70% (${coastStability}%)`,
          done: coastStability >= 70,
        },
        {
          label: `Impacto a Sul ≤ 10% (${southImpact}%)`,
          done: southImpact <= 10,
        },
        { label: `Custo Acessível (${costLabel})`, done: totalCost <= 65 },
      ];
    } else if (missionId === "zee_upwelling") {
      checks = [
        {
          label: `Stocks marinhos ≥ 70% (${fishStocks}%)`,
          done: fishStocks >= 70,
        },
        {
          label: `Fiscalização ZEE ≥ 60% (${enforcement}%)`,
          done: enforcement >= 60,
        },
      ];
    } else if (missionId === "litoral_2050") {
      checks = [
        {
          label: `Costa ≥ 70% (${coastStability}%)`,
          done: coastStability >= 70,
        },
        {
          label: `Impacto a Sul ≤ 15% (${southImpact}%)`,
          done: southImpact <= 15,
        },
        {
          label: `Stocks ≥ 70% (${fishStocks}%)`,
          done: fishStocks >= 70,
        },
        { label: `Custo não Proibitivo (${costLabel})`, done: totalCost <= 95 },
      ];
    }

    const checksAllDone =
      missionId !== "sandbox" &&
      checks.length > 0 &&
      checks.every((c) => c.done);

    return {
      coastStability,
      coastLabel,
      coastStatus,
      southImpact,
      southLabel,
      southStatus,
      fishStocks,
      costLabel,
      costStatus,
      checks,
      checksAllDone,
    };
  }, [levels, season, missionId]);

  useEffect(() => {
    if (!started || !isRunning || showReport) return;
    const id = window.setInterval(() => {
      if (sim.checksAllDone) {
        setHoldProgress((p) => Math.min(100, p + 40));
      } else {
        setHoldProgress((p) => Math.max(0, p - 40));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, isRunning, showReport, sim.checksAllDone]);

  const missionMet =
    Boolean(completed[missionId]) ||
    (sim.checksAllDone && holdProgress >= 100);

  useEffect(() => {
    if (sim.checksAllDone && holdProgress >= 100 && !completed[missionId]) {
      setCompleted((prev) => ({ ...prev, [missionId]: true }));
      playSuccessChime();
    }
  }, [sim.checksAllDone, holdProgress, missionId, completed]);

  const completedCount = MISSION_IDS.filter((id) => completed[id]).length;
  const allMissionsDone = completedCount === MISSION_IDS.length;

  if (!started) {
    return (
      <TitleScreen
        title="DERIVA"
        subtitle="Litoral · Deriva Norte–Sul · ZEE · Upwelling & Pesca"
        description="Gere um troço da costa ocidental portuguesa e a sua Zona Económica Exclusiva. Cada obra de defesa costeira tem efeito dominó a sul (sotamar), e a pesca depende do upwelling sazonal e da fiscalização."
        features={[
          {
            title: "1. Protege sem erodir a sul",
            description:
              "Equilibra esporões, alimentação artificial, dunas e recuo programado.",
          },
          {
            title: "2. Gere a ZEE e a pesca",
            description:
              "Ajusta quotas e vigilância marinha consoante a força do upwelling.",
          },
          {
            title: "3. Regista a evidência",
            description:
              "Gera o relatório final com nota de 0 a 20 e síntese causa–efeito.",
          },
        ]}
        onStart={() => setStarted(true)}
      />
    );
  }

  if (showReport) {
    const summary: ScenarioSummary[] = LEVERS.map((l) => ({
      id: l.id,
      title: l.name,
      rockType: l.tag,
      finalRunoffPct: levels[l.id] ?? 0,
      finalInfiltrationPct: sim.fishStocks,
      riskLabel:
        l.group === "coast"
          ? `Costa: ${sim.coastStability}%`
          : `Stocks: ${sim.fishStocks}%`,
    }));

    return (
      <ReportScreen
        gameTitle="DERIVA"
        results={summary}
        completedMissions={completedCount}
        totalMissions={MISSION_IDS.length}
        missionLog={MISSION_IDS.map((id) => ({
          id,
          label: SHORT_LABELS[id],
          done: Boolean(completed[id]),
        }))}
        synthesisNote={activeMission.synthesis}
        onBack={() => setShowReport(false)}
      />
    );
  }

  const metrics: [HudMetric, HudMetric, HudMetric] = [
    {
      label: "Costa",
      value: `${sim.coastLabel} (${sim.coastStability}%)`,
      status: sim.coastStatus,
    },
    {
      label: "Impacto a Sul",
      value: sim.southLabel,
      status: sim.southStatus,
    },
    {
      label: "Custo",
      value: sim.costLabel,
      status: sim.costStatus,
    },
  ];

  const getIcon = (id: string) => {
    switch (id) {
      case "alimentacao":
        return <Shovel className="h-4 w-4 text-amber-400" />;
      case "esporoes":
        return <Anchor className="h-4 w-4 text-rose-400" />;
      case "enrocamento":
        return <ShieldAlert className="h-4 w-4 text-orange-400" />;
      case "dunas":
        return <Trees className="h-4 w-4 text-emerald-400" />;
      case "recuo":
        return <Home className="h-4 w-4 text-sky-400" />;
      case "pesca_esforco":
        return <Fish className="h-4 w-4 text-cyan-400" />;
      default:
        return <Radar className="h-4 w-4 text-indigo-400" />;
    }
  };

  const coastLevers = LEVERS.filter((l) => l.group === "coast");
  const marineLevers = LEVERS.filter((l) => l.group === "marine");

  const renderLeverCard = (l: LeverConfig) => {
    const pct = levels[l.id] ?? 0;
    const isHighSouth = l.id === "esporoes" && pct >= 50;
    const isOverfishing = l.id === "pesca_esforco" && pct >= 70;

    return (
      <div
        key={l.id}
        className={`rounded-2xl border px-3.5 py-2.5 space-y-2 transition ${
          isHighSouth || isOverfishing
            ? "border-rose-500/35 bg-stone-900/90"
            : "border-stone-800/80 bg-stone-900/85"
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-stone-950 border border-stone-800">
              {getIcon(l.id)}
            </span>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-sm font-bold leading-tight text-stone-100">
                  {l.name}
                </h3>
                {isHighSouth && (
                  <span className="rounded bg-rose-500/20 border border-rose-500/40 px-1.5 py-0.5 text-[9px] font-bold uppercase text-rose-300">
                    Erosão a sul
                  </span>
                )}
                {isOverfishing && (
                  <span className="rounded bg-rose-500/20 border border-rose-500/40 px-1.5 py-0.5 text-[9px] font-bold uppercase text-rose-300">
                    Sobrepesca
                  </span>
                )}
              </div>
              <p className="text-[11px] text-stone-400 mt-0.5 [&_button]:!text-stone-400 [&_button]:!border-stone-600/60 [&_button:hover]:!text-stone-200">
                <CurricularTooltip conceptKey={l.conceptKey} label={l.tag} />
              </p>
            </div>
          </div>

          <span className="text-sm font-bold text-amber-300 tabular-nums">
            {pct}%
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={100}
          step={10}
          value={pct}
          onChange={(e) => setLevel(l.id, Number(e.target.value))}
          className={`w-full cursor-pointer ${
            isHighSouth || isOverfishing
              ? "accent-rose-500"
              : l.group === "marine"
              ? "accent-cyan-500"
              : "accent-emerald-500"
          }`}
        />

        <div className="flex items-center justify-between text-[10px] text-stone-500 tabular-nums">
          <button
            type="button"
            onClick={() => setLevel(l.id, 0)}
            className="hover:text-stone-300"
          >
            Mínimo (0%)
          </button>
          <button
            type="button"
            onClick={() => setLevel(l.id, 100)}
            className="hover:text-stone-300"
          >
            Máximo (100%)
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col">
      <GameHud
        metrics={metrics}
        isRunning={isRunning}
        onToggleRun={() => setIsRunning((r) => !r)}
        onReset={() => selectMission(missionId)}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-3 pb-24 space-y-3">
        {/* Seletor de Missões */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {MISSIONS.map((m) => {
            const active = m.id === missionId;
            const isDone = Boolean(completed[m.id]);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => selectMission(m.id)}
                className={`inline-flex shrink-0 sm:flex-1 min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-medium transition ${
                  active
                    ? "bg-amber-500 text-stone-950 font-semibold shadow-[0_0_16px_rgba(245,158,11,0.22)]"
                    : isDone
                    ? "bg-emerald-950/50 text-emerald-300 border border-emerald-500/35 hover:bg-emerald-950/80"
                    : "bg-stone-900/90 text-stone-400 border border-stone-800/90 hover:border-stone-700 hover:text-stone-200"
                }`}
              >
                {m.id === "sandbox" ? (
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                ) : isDone ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : null}
                <span>{SHORT_LABELS[m.id]}</span>
              </button>
            );
          })}
        </div>

        {/* Selo de celebração quando todas as 5 missões estão concluídas */}
        {allMissionsDone && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-500/45 bg-emerald-950/45 px-4 py-2.5 text-xs text-emerald-200">
            <span className="inline-flex items-center gap-2 font-semibold">
              <Trophy className="h-4 w-4 text-emerald-400" />
              Percurso completo (5/5 missões)! Já podes gerar o relatório final com nota 20/20 ou explorar o Modo Livre.
            </span>
            <button
              type="button"
              onClick={() => setShowReport(true)}
              className="rounded-lg bg-emerald-500 px-3 py-1 text-[11px] font-bold text-stone-950 hover:bg-emerald-400"
            >
              Ver Relatório
            </button>
          </div>
        )}

        {/* Card de Missão */}
        <div
          className={`relative overflow-hidden rounded-2xl border px-3.5 py-2.5 transition ${
            missionMet
              ? "border-emerald-500/40 bg-gradient-to-br from-emerald-950/40 via-stone-900/80 to-stone-950"
              : "border-stone-800/90 bg-gradient-to-br from-stone-900/95 via-stone-900/75 to-stone-950"
          }`}
        >
          <div
            className={`absolute inset-y-0 left-0 w-1 ${
              missionMet ? "bg-emerald-400" : "bg-amber-500"
            }`}
          />

          <div className="flex flex-col gap-2 pl-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-lg ${
                      missionMet
                        ? "bg-emerald-500/15 text-emerald-400 animate-pulse"
                        : "bg-amber-500/15 text-amber-400"
                    }`}
                  >
                    {missionMet ? (
                      <Trophy className="h-3.5 w-3.5" />
                    ) : (
                      <Target className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <h2 className="text-sm font-bold text-stone-100">
                    {activeMission.label}
                  </h2>
                  {activeMission.step && (
                    <span className="text-[11px] font-medium text-stone-500 tabular-nums">
                      {activeMission.step}
                    </span>
                  )}
                  <span className="hidden md:inline text-xs text-stone-400">
                    · {activeMission.context}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className={`inline-flex h-6 items-center gap-1 rounded-lg border px-2 text-[11px] font-medium transition ${
                    showHint
                      ? "border-amber-500/50 bg-amber-500/15 text-amber-200"
                      : "border-stone-700/80 bg-stone-950/80 text-amber-300 hover:bg-stone-800"
                  }`}
                >
                  <Lightbulb className="h-3 w-3" />
                  {showHint ? "Fechar" : "Dica"}
                </button>
              </div>

              <p className="md:hidden text-xs leading-snug text-stone-400">
                {activeMission.context}
              </p>

              {showHint && (
                <p className="rounded-xl border border-amber-500/25 bg-amber-950/30 px-3 py-1.5 text-[11px] leading-relaxed text-amber-200">
                  {activeMission.hint}
                </p>
              )}

              {missionMet && (
                <p className="rounded-xl border border-emerald-500/25 bg-emerald-950/35 px-3 py-1.5 text-[11px] leading-relaxed text-emerald-200">
                  {activeMission.synthesis}
                </p>
              )}

              {sim.checks.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {sim.checks.map((chk, idx) => (
                    <span
                      key={idx}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-medium ${
                        chk.done
                          ? "border-emerald-500/40 bg-emerald-950/45 text-emerald-300"
                          : "border-amber-500/30 bg-amber-950/20 text-amber-200"
                      }`}
                    >
                      {chk.done ? (
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Circle className="h-3 w-3 text-amber-400/70" />
                      )}
                      {chk.label}
                    </span>
                  ))}
                </div>
              )}

              {sim.checksAllDone && !missionMet && (
                <div className="pt-0.5 space-y-1">
                  <div className="flex justify-between text-[10px] font-medium text-emerald-300">
                    <span>A validar equilíbrio costeiro e marinho…</span>
                    <span>{Math.round(holdProgress)}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-950">
                    <div
                      className="h-full bg-emerald-400 transition-all duration-300"
                      style={{ width: `${holdProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {missionMet && activeMission.nextId && (
              <button
                type="button"
                onClick={() => selectMission(activeMission.nextId!)}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-stone-950 transition hover:bg-emerald-400"
              >
                {activeMission.nextId === "sandbox"
                  ? "Modo Livre"
                  : "Próxima Missão"}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Corte Animado do Litoral, Upwelling & ZEE */}
        <DerivaScene
          season={season}
          coastStability={sim.coastStability}
          coastLabel={sim.coastLabel}
          costLabel={sim.costLabel}
          costStatus={sim.costStatus}
          southImpact={sim.southImpact}
          fishStocks={sim.fishStocks}
          esporoesPct={levels.esporoes ?? 0}
          dunasPct={levels.dunas ?? 0}
          recuoPct={levels.recuo ?? 0}
          enrocamentoPct={levels.enrocamento ?? 0}
          alimentacaoPct={levels.alimentacao ?? 0}
          pescaPct={levels.pesca_esforco ?? 0}
          fiscalizacaoPct={levels.fiscalizacao_zee ?? 0}
        />

        {/* Estado Sazonal: Upwelling, Linha de Costa & Stocks */}
        <div className="rounded-2xl border border-stone-800/80 bg-stone-900/90 px-4 py-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-sky-400 font-semibold">
                <Wind className="h-3 w-3" />
                {SEASON_INFO[season].label}
              </span>
              <span className="text-stone-700">·</span>
              <span className="text-xs text-stone-300">
                {SEASON_INFO[season].desc}
              </span>
              <span className="text-[11px] [&_button]:!text-stone-400 [&_button]:!border-stone-600/60">
                <CurricularTooltip conceptKey="upwelling" label="Upwelling" />
              </span>
            </div>

            <span
              className={`rounded-lg border px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                sim.fishStocks >= 70
                  ? "border-cyan-500/35 bg-cyan-950/35 text-cyan-300"
                  : sim.fishStocks >= 45
                  ? "border-amber-500/35 bg-amber-950/30 text-amber-200"
                  : "border-rose-500/35 bg-rose-950/35 text-rose-300"
              }`}
            >
              Stocks Marinhos: {sim.fishStocks}%
            </span>
          </div>

          {missionId === "sandbox" && (
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(SEASON_INFO) as SeasonMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSeason(mode)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                    season === mode
                      ? "border-amber-500 bg-amber-500/20 text-amber-200"
                      : "border-stone-800 bg-stone-950 text-stone-400 hover:text-stone-200"
                  }`}
                >
                  {SEASON_INFO[mode].label}
                </button>
              ))}
            </div>
          )}

          {/* Barra dupla: Estabilidade da Costa vs. Stocks Marinhos */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] tabular-nums">
                <span className="inline-flex items-center gap-1 text-stone-400">
                  <Waves className="h-3 w-3 text-emerald-400" />
                  Estabilidade da Costa
                </span>
                <strong className="text-stone-100">
                  {sim.coastStability}%
                </strong>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-950">
                <div
                  className={`h-full transition-all duration-300 ${
                    sim.coastStability >= 70
                      ? "bg-emerald-500"
                      : sim.coastStability >= 45
                      ? "bg-amber-400"
                      : "bg-rose-500"
                  }`}
                  style={{ width: `${sim.coastStability}%` }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] tabular-nums">
                <span className="inline-flex items-center gap-1 text-stone-400">
                  <Fish className="h-3 w-3 text-cyan-400" />
                  Stocks Marinhos (ZEE)
                </span>
                <strong className="text-stone-100">{sim.fishStocks}%</strong>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-950">
                <div
                  className={`h-full transition-all duration-300 ${
                    sim.fishStocks >= 70
                      ? "bg-cyan-500"
                      : sim.fishStocks >= 45
                      ? "bg-amber-400"
                      : "bg-rose-500"
                  }`}
                  style={{ width: `${sim.fishStocks}%` }}
                />
              </div>
            </div>
          </div>

          {sim.coastStability < 45 && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3 py-1.5 text-xs text-rose-200">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
              <span>
                Risco crítico de recuo costeiro e galgamento oceânico!
              </span>
            </div>
          )}

          {sim.fishStocks < 45 && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3 py-1.5 text-xs text-rose-200">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
              <span>
                Risco de sobrepesca na ZEE! Reduz as quotas ou reforça a
                fiscalização.
              </span>
            </div>
          )}
        </div>

        {/* Grupo 1: Defesa Costeira & Ordenamento */}
        <section className="space-y-2">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-emerald-400/90 px-1">
            Defesa Costeira & Ordenamento (Deriva Norte–Sul)
          </h3>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {coastLevers.map(renderLeverCard)}
          </div>
        </section>

        {/* Grupo 2: ZEE, Upwelling & Pesca */}
        <section className="space-y-2">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-cyan-400/90 px-1">
            Recursos Marinhos (ZEE, Upwelling & Pesca)
          </h3>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {marineLevers.map(renderLeverCard)}
          </div>
        </section>
      </main>

      {/* Modal de Glossário */}
      {showGlossary && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowGlossary(false)}
        >
          <div
            className="w-full max-w-lg max-h-[80vh] overflow-y-auto rounded-2xl border border-stone-700 bg-stone-900 p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <h2 className="text-sm font-bold text-amber-300 flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Glossário · Litoral & Mar
              </h2>
              <button
                type="button"
                onClick={() => setShowGlossary(false)}
                className="rounded-lg p-1 text-stone-400 hover:bg-stone-800 hover:text-stone-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              {Object.values(MB1_T3_GLOSSARY).map((entry) => (
                <div
                  key={entry.term}
                  className="rounded-xl border border-stone-800 bg-stone-950/70 p-3 space-y-1"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-xs font-bold text-stone-100">
                      {entry.term}
                    </h3>
                    {entry.pageRef && (
                      <span className="text-[10px] text-stone-500 shrink-0">
                        {entry.pageRef}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] leading-relaxed text-stone-400">
                    {entry.definition}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-800/80 bg-stone-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-2.5">
          <button
            type="button"
            onClick={() => setShowGlossary(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-stone-900 px-3.5 py-2 text-xs font-medium text-stone-200 transition hover:bg-stone-800"
          >
            <BookOpen className="h-4 w-4 text-amber-400" />
            Glossário
          </button>

          <button
            type="button"
            onClick={() => setShowReport(true)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-stone-950 transition ${
              allMissionsDone
                ? "bg-emerald-500 hover:bg-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.45)]"
                : "bg-amber-500 hover:bg-amber-400"
            }`}
          >
            <FileText className="h-4 w-4" />
            Concluir & Relatório
          </button>
        </div>
      </footer>
    </div>
  );
}
