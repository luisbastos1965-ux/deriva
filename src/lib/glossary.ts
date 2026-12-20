export interface GlossaryEntry {
  term: string;
  definition: string;
  pageRef?: string;
}

export const MB1_T3_GLOSSARY: Record<
  | "deriva_litoral"
  | "esporao"
  | "alimentacao_artificial"
  | "reabilitacao_dunar"
  | "recuo_programado"
  | "zee"
  | "upwelling"
  | "pesca_sustentavel",
  GlossaryEntry
> = {
  deriva_litoral: {
    term: "Deriva Litoral",
    definition:
      "Transporte de sedimentos (areias) ao longo da costa provocado pela ondulação oblíqua. Em Portugal continental predomina o sentido norte–sul.",
    pageRef: "MB1 · Tema 3",
  },
  esporao: {
    term: "Esporão (Barlamar vs. Sotamar)",
    definition:
      "Obra transversal de defesa costeira. Acumula areia a norte (barlamar), mas retém o transporte natural e agrava a erosão a sul (sotamar).",
    pageRef: "MB1 · Tema 3",
  },
  alimentacao_artificial: {
    term: "Alimentação Artificial de Praias",
    definition:
      "Reposição mecânica de areia nas praias em erosão. Protege a costa sem prejudicar os troços vizinhos, mas exige manutenção cara e regular.",
    pageRef: "MB1 · Tema 3",
  },
  reabilitacao_dunar: {
    term: "Reabilitação Dunar",
    definition:
      "Proteção natural do cordão dunar com vegetação autóctone e passadiços. É barata e sustentável, mas exige espaço e tempo para atuar.",
    pageRef: "MB1 · Tema 3",
  },
  recuo_programado: {
    term: "Recuo Programado",
    definition:
      "Medida de ordenamento (POOC/POC) que afasta edifícios e infraestruturas da faixa de risco costeiro, reduzindo vulnerabilidades futuras.",
    pageRef: "MB1 · Tema 3",
  },
  zee: {
    term: "Zona Económica Exclusiva (ZEE)",
    definition:
      "Faixa marítima até 200 milhas náuticas onde o Estado tem direitos soberanos de exploração de recursos (pesca, energia, minerais). A de Portugal é uma das maiores da Europa.",
    pageRef: "MB1 · Tema 3",
  },
  upwelling: {
    term: "Upwelling (Afloramento Costeiro)",
    definition:
      "Subida de águas frias e ricas em nutrientes do fundo do mar para a superfície, provocada pelos ventos de norte (Nortada) no verão, aumentando a produtividade piscícola.",
    pageRef: "MB1 · Tema 3",
  },
  pesca_sustentavel: {
    term: "Pesca Sustentável & Quotas",
    definition:
      "Gestão do esforço de pesca (quotas, defeso e seletividade das artes) para evitar a sobrepesca e permitir a regeneração dos stocks marinhos.",
    pageRef: "MB1 · Tema 3",
  },
};

// Aliases de compatibilidade caso o CurricularTooltip importe outros nomes
export const MB1_T2_GLOSSARY = MB1_T3_GLOSSARY;
export const MB1_DERIVA_GLOSSARY = MB1_T3_GLOSSARY;
