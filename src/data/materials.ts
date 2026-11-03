/**
 * SAMPLE DATA — illustrative reference values for the interface prototype.
 * Values are approximate room-temperature figures and are not used by any
 * simulation. The `properties` map is open-ended so new physical properties
 * can be added later without changing the type.
 */
export type MaterialCategory = "metal" | "ceramic" | "polymer" | "composite" | "natural";

export interface PropertyValue {
  value: number;
  unit: string;
}

export type PropertyKey =
  | "density"
  | "youngsModulus"
  | "tensileStrength"
  | "meltingPoint"
  | "thermalConductivity";

export const PROPERTY_LABELS: Record<PropertyKey, string> = {
  density: "Density",
  youngsModulus: "Young's modulus",
  tensileStrength: "Tensile strength",
  meltingPoint: "Melting / decomposition",
  thermalConductivity: "Thermal conductivity",
};

export interface Material {
  id: string;
  code: string;
  name: string;
  category: MaterialCategory;
  summary: string;
  properties: Partial<Record<PropertyKey, PropertyValue>>;
}

export const MATERIALS: Material[] = [
  {
    id: "steel-1020", code: "MT-001", name: "Carbon steel (1020)", category: "metal",
    summary: "Low-carbon structural steel. Common baseline for frames and fasteners.",
    properties: {
      density: { value: 7870, unit: "kg/m³" }, youngsModulus: { value: 200, unit: "GPa" },
      tensileStrength: { value: 420, unit: "MPa" }, meltingPoint: { value: 1793, unit: "K" },
      thermalConductivity: { value: 51.9, unit: "W/m·K" },
    },
  },
  {
    id: "al-6061", code: "MT-002", name: "Aluminium 6061-T6", category: "metal",
    summary: "Precipitation-hardened alloy with good strength-to-weight ratio.",
    properties: {
      density: { value: 2700, unit: "kg/m³" }, youngsModulus: { value: 68.9, unit: "GPa" },
      tensileStrength: { value: 310, unit: "MPa" }, meltingPoint: { value: 855, unit: "K" },
      thermalConductivity: { value: 167, unit: "W/m·K" },
    },
  },
  {
    id: "copper", code: "MT-003", name: "Copper (C110)", category: "metal",
    summary: "High electrical and thermal conductivity; ductile.",
    properties: {
      density: { value: 8940, unit: "kg/m³" }, youngsModulus: { value: 117, unit: "GPa" },
      tensileStrength: { value: 220, unit: "MPa" }, meltingPoint: { value: 1358, unit: "K" },
      thermalConductivity: { value: 388, unit: "W/m·K" },
    },
  },
  {
    id: "alumina", code: "MT-004", name: "Alumina (Al₂O₃)", category: "ceramic",
    summary: "Hard, wear-resistant technical ceramic. Brittle in tension.",
    properties: {
      density: { value: 3950, unit: "kg/m³" }, youngsModulus: { value: 370, unit: "GPa" },
      tensileStrength: { value: 300, unit: "MPa" }, meltingPoint: { value: 2345, unit: "K" },
      thermalConductivity: { value: 30, unit: "W/m·K" },
    },
  },
  {
    id: "glass", code: "MT-005", name: "Soda-lime glass", category: "ceramic",
    summary: "Amorphous silicate. Transparent, brittle, low conductivity.",
    properties: {
      density: { value: 2500, unit: "kg/m³" }, youngsModulus: { value: 70, unit: "GPa" },
      tensileStrength: { value: 45, unit: "MPa" }, thermalConductivity: { value: 1.0, unit: "W/m·K" },
    },
  },
  {
    id: "hdpe", code: "MT-006", name: "HDPE", category: "polymer",
    summary: "Tough thermoplastic with low density and good chemical resistance.",
    properties: {
      density: { value: 955, unit: "kg/m³" }, youngsModulus: { value: 1.0, unit: "GPa" },
      tensileStrength: { value: 30, unit: "MPa" }, meltingPoint: { value: 403, unit: "K" },
      thermalConductivity: { value: 0.48, unit: "W/m·K" },
    },
  },
  {
    id: "cfrp", code: "MT-007", name: "Carbon fibre (CFRP)", category: "composite",
    summary: "Anisotropic laminate. Values shown are along the fibre direction.",
    properties: {
      density: { value: 1600, unit: "kg/m³" }, youngsModulus: { value: 135, unit: "GPa" },
      tensileStrength: { value: 1500, unit: "MPa" },
    },
  },
  {
    id: "oak", code: "MT-008", name: "Oak (along grain)", category: "natural",
    summary: "Hardwood. Strongly direction-dependent and moisture-sensitive.",
    properties: {
      density: { value: 750, unit: "kg/m³" }, youngsModulus: { value: 11, unit: "GPa" },
      tensileStrength: { value: 90, unit: "MPa" }, thermalConductivity: { value: 0.17, unit: "W/m·K" },
    },
  },
];

export const CATEGORIES: MaterialCategory[] = ["metal", "ceramic", "polymer", "composite", "natural"];
