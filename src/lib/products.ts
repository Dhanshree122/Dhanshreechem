import type { MoleculeKey } from "./molecules";

export type Product = {
  code: string;
  name: string;
  formula: string;
  cas: string;
  uses: string;
  molecule: MoleculeKey;
};

export type Category = {
  id: string;
  index: string;
  title: string;
  short: string;
  long: string;
  note?: string;
  molecule: MoleculeKey;
  products: Product[];
};

export const categories: Category[] = [
  {
    id: "glycols",
    index: "01",
    title: "Glycols",
    short:
      "MEG, DEG and TEG for industrial applications — sourced for consistency and supplied in bulk or HDPE drum packing.",
    long: "Mono, di and tri ethylene glycol sourced for consistency and supplied in bulk or HDPE drum packing — matched to your plant intake and container planning.",
    note: "Typical buyer contexts include polyester intermediates, coolants, solvents and process chemistry — confirm grade and application at enquiry.",
    molecule: "meg",
    products: [
      {
        code: "MEG",
        name: "Mono Ethylene Glycol",
        formula: "C₂H₆O₂",
        cas: "107-21-1",
        uses: "Polyester intermediates · coolants",
        molecule: "meg",
      },
      {
        code: "DEG",
        name: "Di Ethylene Glycol",
        formula: "C₄H₁₀O₃",
        cas: "111-46-6",
        uses: "Resins · plasticisers · solvents",
        molecule: "deg",
      },
      {
        code: "TEG",
        name: "Tri Ethylene Glycol",
        formula: "C₆H₁₄O₄",
        cas: "112-27-6",
        uses: "Dehydration · humectants · process",
        molecule: "teg",
      },
    ],
  },
  {
    id: "confectionery",
    index: "02",
    title: "Confectionery Inputs",
    short:
      "Liquid glucose and maize starch powder for manufacturers seeking dependable quality and repeatable supply cycles.",
    long: "Food-process ingredients supplied with attention to quality and repeatability — ideal for confectionery and related manufacturing lines that depend on stable input chemistry.",
    note: "Ask for packing preferences, shipment mode and documentation support when preparing orders.",
    molecule: "glucose",
    products: [
      {
        code: "LG",
        name: "Liquid Glucose",
        formula: "Glucose syrup",
        cas: "8029-43-4",
        uses: "Confectionery · bakery · food lines",
        molecule: "glucose",
      },
      {
        code: "MSP",
        name: "Maize Starch Powder",
        formula: "(C₆H₁₀O₅)ₙ",
        cas: "9005-25-8",
        uses: "Moulding · thickening · binding",
        molecule: "starch",
      },
    ],
  },
  {
    id: "industrial",
    index: "03",
    title: "Industrial Chemicals",
    short:
      "Solvents and allied industrial chemicals arranged to match process needs, with emphasis on safe, ethical distribution.",
    long: "Beyond our featured lines, we arrange additional industrial chemicals and solvents to match process needs — leveraging regional sourcing relationships and practical packing options.",
    molecule: "toluene",
    products: [
      {
        code: "SOL",
        name: "Industrial Solvents",
        formula: "Per grade",
        cas: "On enquiry",
        uses: "Process · cleaning · formulation",
        molecule: "toluene",
      },
      {
        code: "AIC",
        name: "Allied Industrial Chemicals",
        formula: "Per grade",
        cas: "On enquiry",
        uses: "Sourced to your specification",
        molecule: "toluene",
      },
    ],
  },
];
