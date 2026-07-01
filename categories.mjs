export const CATEGORY_SLUGS = [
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

export const CATEGORY_SET = new Set(CATEGORY_SLUGS);

export const SIDEBAR_NAV = [
  { slug: "Cleaning-machine", label: "Vegetable washer" },
  { slug: "Vegetable-slicer", label: "Vegetable cutter" },
  { slug: "Meat-cutter", label: "Meat cuttin machine" },
  { slug: "Dryer", label: "Food drying chamber" },
  { slug: "Stir-fry-machine", label: "Stir-fry machine" },
  {
    slug: "Slaughtering-equipment",
    label: "Slaughtering equipment",
    children: [
      { slug: "Chicken-Slaughtering-Equipment", label: "Chicken Slaughtering Equipment" },
      { slug: "Small-Capacity-Standalone-Equipment", label: "Small Capacity Standalone Equipment" },
      { slug: "Live-Poultry-Conveying-Equipment", label: "Live Poultry Conveying Equipment" },
      { slug: "Scalding---Plucking-Equipment", label: "Scalding & Plucking Equipment" },
      { slug: "Chicken-Feet-By-product-Processing-Equipment", label: "Chicken Feet By-product Processing Equipment" },
      { slug: "Cleaning---Pre-cooling-Equipment", label: "Cleaning & Pre-cooling Equipment" },
      { slug: "-Cutting--Weighing---Packaging-Equipment", label: "Cutting, Weighing & Packaging Equipment" },
      { slug: "Spare-Parts---Supporting-Equipment", label: "Spare Parts & Supporting Equipment" },
      { slug: "Internal-Organs---By-product-Treatment-Equipment", label: "Internal Organs & By-product Treatment Equipment" }
    ]
  }
];
