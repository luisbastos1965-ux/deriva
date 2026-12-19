export interface GlossaryEntry {
  term: string;
  definition: string;
  pageRef?: string;
}

export const MB1_T3_GLOSSARY: Record<string, GlossaryEntry> = {
  deriva_ns: {
    term: "Deriva norte-sul",
    definition:
      "Corrente paralela à linha de praia, induzida pela aproximação oblíqua das ondas, que transporta sedimentos ao longo da costa ocidental portuguesa.",
    pageRef: "MB1, p. 65",
  },
  abrasao_marinha: {
    term: "Abrasão marinha",
    definition:
      "Desgaste da costa pela ação mecânica e química das ondas, correntes, marés e dos materiais que transportam, formando plataformas de abrasão e arribas fósseis.",
    pageRef: "MB1, p. 64",
  },
  upwelling: {
    term: "Upwelling",
    definition:
      "Corrente marítima ascendente causada pela nortada no verão: afasta águas superficiais quentes e faz subir águas frias ricas em nutrientes, atraindo cardumes.",
    pageRef: "MB1, p. 68–69",
  },
  nortada: {
    term: "Nortada",
    definition:
      "Vento de norte ou noroeste que sopra na costa ocidental de Portugal continental, sobretudo no verão.",
    pageRef: "MB1, p. 69",
  },
  plataforma_continental: {
    term: "Plataforma continental",
    definition:
      "Extensão submersa da crosta continental até cerca dos 200 m de profundidade. Em Portugal é estreita (20 a 60 km), concentrando luz solar, plâncton e pescado.",
    pageRef: "MB1, p. 66–68",
  },
  zee: {
    term: "Zona Económica Exclusiva (ZEE)",
    definition:
      "Área marítima desde a linha de costa até às 200 milhas onde o Estado costeiro tem direito de exploração, gestão e conservação dos recursos naturais.",
    pageRef: "MB1, p. 70",
  },
  quotas_pesca: {
    term: "Quotas de pesca",
    definition:
      "Quantidade máxima de capturas de determinada espécie autorizada à frota pesqueira de um país, no âmbito da Política Comum de Pescas.",
    pageRef: "MB1, p. 75",
  },
};
