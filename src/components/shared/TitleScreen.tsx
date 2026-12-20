"use client";

import { ArrowRight, Compass, Target, FileCheck2 } from "lucide-react";

interface FeatureItem {
  title: string;
  description: string;
}

interface TitleScreenProps {
  title: string;
  subtitle: string;
  description: string;
  features?: [FeatureItem, FeatureItem, FeatureItem];
  coverSrc?: string;
  onStart: () => void;
}

export function TitleScreen({
  title,
  subtitle,
  description,
  features,
  onStart,
}: TitleScreenProps) {
  return (
    <div className="relative flex min-h-screen flex-col justify-center bg-stone-950 text-stone-100">
      {/* Conteúdo principal */}
      <main className="mx-auto w-full max-w-4xl px-6 py-12">
        <h1 className="text-5xl font-black uppercase tracking-widest text-stone-100 sm:text-6xl">
          {title}
        </h1>
        <div className="mt-3 h-1 w-16 rounded-full bg-amber-500" />
        <p className="mt-3 text-sm font-medium tracking-wide text-amber-400/90">
          {subtitle}
        </p>

        <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone-300 sm:text-base">
          {description}
        </p>

        {/* Cartões "Como funciona" */}
        {features && (
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {features.map((feat, i) => {
              const Icon = [Compass, Target, FileCheck2][i];
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-stone-800/80 bg-stone-900/75 p-4 transition hover:border-amber-500/40 hover:bg-stone-900/90"
                >
                  <Icon className="h-4 w-4 text-amber-400" />
                  <h2 className="mt-2.5 text-xs font-semibold text-stone-100">
                    {feat.title}
                  </h2>
                  <p className="mt-1 text-[11px] leading-relaxed text-stone-400">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-8">
          <button
            type="button"
            onClick={onStart}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-stone-950 shadow-[0_0_25px_rgba(245,158,11,0.28)] transition hover:bg-amber-400 hover:shadow-[0_0_32px_rgba(245,158,11,0.4)]"
          >
            Começar
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </main>
    </div>
  );
}
