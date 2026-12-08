export const CATEGORY_SLUGS = [
  "Industrial-3D-Printers",
  "C6-Series",
  "C9-Series",
  "C12-Series",
  "C16-Series",
  "Large-Format-LSAM",
  "Robot-Series",
  "Pellet-Print-Heads",
  "Printing-Materials",
  "Filament-Extruder"
];

export const CATEGORY_SET = new Set(CATEGORY_SLUGS);

/** @deprecated food machinery slugs — removed from site; kept for cleanup scripts */
export const LEGACY_FOOD_CATEGORY_SLUGS = [
  "Cleaning-machine",
  "Vegetable-slicer",
  "Meat-cutter",
  "Dryer",
  "Stir-fry-machine",
  "Slaughtering-equipment",
  "Chicken-Slaughtering-Equipment",
  "Small-Capacity-Standalone-Equipment",
  "Live-Poultry-Conveying-Equipment",
  "Scalding---Plucking-Equipment",
  "Chicken-Feet-By-product-Processing-Equipment",
  "Cleaning---Pre-cooling-Equipment",
  "-Cutting--Weighing---Packaging-Equipment",
  "Spare-Parts---Supporting-Equipment",
  "Internal-Organs---By-product-Treatment-Equipment"
];

export const SIDEBAR_NAV = [
  {
    slug: "Industrial-3D-Printers",
    label: "Industrial 3D Printers",
    children: [
      { slug: "C6-Series", label: "C6 Series" },
      { slug: "C9-Series", label: "C9 Series" },
      { slug: "C12-Series", label: "C12 Series" },
      { slug: "C16-Series", label: "C16 Series" },
      { slug: "Large-Format-LSAM", label: "C40 LSAM" },
      { slug: "Robot-Series", label: "Robot Series" },
      { slug: "Pellet-Print-Heads", label: "Pellet print heads" },
      { slug: "Printing-Materials", label: "Printing materials" }
    ]
  },
  { slug: "Filament-Extruder", label: "3D filament extruder" }
];
