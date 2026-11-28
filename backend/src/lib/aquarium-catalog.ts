import {
  createInventoryLevelsWorkflow,
  createProductCategoriesWorkflow,
  createProductOptionsWorkflow,
  createProductsWorkflow,
} from "@medusajs/medusa/core-flows";
import type { MedusaContainer } from "@medusajs/framework";
import { ProductStatus } from "@medusajs/framework/utils";

/**
 * Single source of truth for the Scaper Choice catalogue: aquarium lighting,
 * filtration and planted-tank substrates only. Prices are in INR and taken
 * from the corresponding aquazones.in listings.
 */

export const PRODUCT_CATEGORIES = ["Lights", "Filters", "Soil & Substrates"];

export const PRODUCT_OPTIONS = [
  {
    title: "Model",
    values: [
      "XP-300",
      "XP-450",
      "XP-600",
      "XP-800",
      "XP-900",
      "XP-1200",
      "S3-8W",
      "S3-13W",
    ],
  },
  {
    title: "Length",
    values: ["30 cm", "45 cm", "60 cm", "90 cm", "120 cm"],
  },
  {
    title: "Pack Size",
    values: ["2 L", "3 L", "5 L", "9 L", "27 L"],
  },
  {
    title: "Configuration",
    values: ["Standard"],
  },
];

export type CatalogVariant = {
  title: string;
  sku: string;
  amount: number;
  stock: number;
  options?: Record<string, string>;
};

export type CatalogProduct = {
  title: string;
  handle: string;
  description: string;
  category: string;
  images: string[];
  variants: CatalogVariant[];
};

const image = (file: string) => `http://localhost:8001/products/${file}`;

export const AQUARIUM_PRODUCTS: CatalogProduct[] = [
  {
    title: "Neo Helios XP Series Flat LED",
    handle: "neo-helios-xp-series",
    description:
      "Neo Helios XP Series flat LED aquarium light with WRGB TriR technology. Slim, bright and built for planted aquariums.",
    category: "Lights",
    images: [
      "imgi_126_neo-xp.webp",
      "neo-xp.png",
      "imgi_201_41Wz42hwZfL.webp",
    ],
    variants: [
      { title: "XP-300 (16W)", sku: "NEO-XP-300", amount: 2550, stock: 12, options: { Model: "XP-300" } },
      { title: "XP-450 (24W)", sku: "NEO-XP-450", amount: 2750, stock: 7, options: { Model: "XP-450" } },
      { title: "XP-600 (32W)", sku: "NEO-XP-600", amount: 3450, stock: 18, options: { Model: "XP-600" } },
      { title: "XP-800 (46W)", sku: "NEO-XP-800", amount: 4450, stock: 5, options: { Model: "XP-800" } },
      { title: "XP-900 (48W)", sku: "NEO-XP-900", amount: 5200, stock: 9, options: { Model: "XP-900" } },
      { title: "XP-1200 (55W)", sku: "NEO-XP-1200", amount: 5950, stock: 14, options: { Model: "XP-1200" } },
    ],
  },
  {
    title: "Neo Helios Flat Nano S3 LED",
    handle: "neo-helios-flat-nano-s3",
    description:
      "Ultra-slim Neo Helios Flat Nano S3 LED for terrariums, small and nano tanks, with vivid colour rendering.",
    category: "Lights",
    images: ["Neo-Helios-S3-Pro-Nano-8W.webp"],
    variants: [
      { title: "S3-8W", sku: "NEO-S3-8W", amount: 740, stock: 16, options: { Model: "S3-8W" } },
      { title: "S3-13W", sku: "NEO-S3-13W", amount: 890, stock: 11, options: { Model: "S3-13W" } },
    ],
  },
  {
    title: "Chihiros WRGB II Slim LED",
    handle: "chihiros-wrgb-ii-slim",
    description:
      "Chihiros WRGB II Slim LED delivers vivid WRGB colour in an ultra-thin fixture for planted aquariums.",
    category: "Lights",
    images: [
      "Chihiros-WRGBII-SLIM-EDITION.webp",
      "Chihiros-WRGBII-SLIM-EDITION-1.webp",
      "Chihiros-WRGBII-SLIM-EDITION-2.webp",
      "Chihiros-WRGBII-SLIM-EDITION-3.webp",
      "Chihiros-WRGBII-SLIM-EDITION-4.webp",
    ],
    variants: [
      { title: "30 cm", sku: "CHI-WRGB2S-30", amount: 10120, stock: 6, options: { Length: "30 cm" } },
      { title: "45 cm", sku: "CHI-WRGB2S-45", amount: 12075, stock: 13, options: { Length: "45 cm" } },
      { title: "60 cm", sku: "CHI-WRGB2S-60", amount: 15525, stock: 8, options: { Length: "60 cm" } },
      { title: "90 cm", sku: "CHI-WRGB2S-90", amount: 19550, stock: 17, options: { Length: "90 cm" } },
      { title: "120 cm", sku: "CHI-WRGB2S-120", amount: 24840, stock: 4, options: { Length: "120 cm" } },
    ],
  },
  {
    title: "SunSun HW-604B External Canister Filter",
    handle: "sunsun-hw-604b-external-filter",
    description:
      "SunSun HW-604B multi-stage external canister filter with 800 L/h flow for freshwater and marine tanks up to 60-75 cm.",
    category: "Filters",
    images: ["HW-604B-External-Filter.webp", "HW-604B-External-Filter-2-scaled.webp"],
    variants: [
      {
        title: "Standard",
        sku: "SS-HW604B",
        amount: 3290,
        stock: 19,
        options: { Configuration: "Standard" },
      },
    ],
  },
  {
    title: "SunSun XBL-300 Hang On Canister Filter",
    handle: "sunsun-xbl-300-hob-filter",
    description:
      "SunSun XBL-300 hang-on canister filter with built-in skimmer and 300 L/h flow for tanks up to 30 cm.",
    category: "Filters",
    images: ["SUNSUN-XBL-300-HOB-filter-with-Skimmer.webp"],
    variants: [
      {
        title: "Standard",
        sku: "SS-XBL300",
        amount: 1700,
        stock: 10,
        options: { Configuration: "Standard" },
      },
    ],
  },
  {
    title: "ADA Aqua Soil Amazonia Ver 2",
    handle: "ada-amazonia-ver-2",
    description:
      "ADA Aqua Soil Amazonia Ver 2 is natural black aquasoil that lowers water hardness and supports healthy planted aquariums.",
    category: "Soil & Substrates",
    images: [
      "ADA-Aqua-Soil-Amazonia-Ver-2.webp",
      "ADA-Aqua-Soil-Amazonia-Ver-2-3-Ltr.webp",
      "Aqua-Soil-Amazonia-Ver.2-1.webp",
    ],
    variants: [
      { title: "3 L", sku: "ADA-AMZ-V2-3L", amount: 1590, stock: 15, options: { "Pack Size": "3 L" } },
      { title: "9 L", sku: "ADA-AMZ-V2-9L", amount: 2975, stock: 3, options: { "Pack Size": "9 L" } },
      { title: "27 L (3 x 9 L)", sku: "ADA-AMZ-V2-27L", amount: 8750, stock: 2, options: { "Pack Size": "27 L" } },
    ],
  },
  {
    title: "2Hr Aquarist APT Feast Aquasoil",
    handle: "2hr-aquarist-apt-feast",
    description:
      "2Hr Aquarist APT Feast Aquasoil is a nutrient-rich active substrate for long-term planted aquarium growth.",
    category: "Soil & Substrates",
    images: [
      "2Hr-Aquarist-APT-Feast-Aquasoil-2Ltr.webp",
      "2Hr-Aquarist-APT-Feast-Aquasoil-5Ltr.webp",
      "2Hr-Aquarist-APT-Feast-Aquasoil-5LtrDetails.webp",
      "2Hr-Aquarist-APT-Feast-Aquasoil-2Ltr-Detail.webp",
      "2Hr-Aquarist-APT-Feast-Aquasoil-Detail.webp",
      "2Hr-Aquarist-APT-Feast-Aquasoil-1.webp",
    ],
    variants: [
      { title: "2 L", sku: "2HR-APT-2L", amount: 1090, stock: 20, options: { "Pack Size": "2 L" } },
      { title: "5 L", sku: "2HR-APT-5L", amount: 2000, stock: 1, options: { "Pack Size": "5 L" } },
    ],
  },
];

type SeedCatalogArgs = {
  container: MedusaContainer;
  query: any;
  logger: { info: (message: string) => void };
  salesChannelId: string;
  shippingProfileId: string;
  locationId: string;
};

/** Creates categories, options, published products and capped stock levels. */
export async function createAquariumCatalog({
  container,
  query,
  logger,
  salesChannelId,
  shippingProfileId,
  locationId,
}: SeedCatalogArgs) {
  const { result: categories } = await createProductCategoriesWorkflow(container).run({
    input: {
      product_categories: PRODUCT_CATEGORIES.map((name) => ({ name, is_active: true })),
    },
  });

  const { result: options } = await createProductOptionsWorkflow(container).run({
    input: { product_options: PRODUCT_OPTIONS },
  });
  const optionIds = new Map(options.map((option) => [option.title, option.id]));

  logger.info("Seeding aquarium products...");
  await createProductsWorkflow(container).run({
    input: {
      products: AQUARIUM_PRODUCTS.map((product) => ({
        title: product.title,
        handle: product.handle,
        description: product.description,
        status: ProductStatus.PUBLISHED,
        category_ids: [
          categories.find((category) => category.name === product.category)!.id,
        ],
        shipping_profile_id: shippingProfileId,
        images: product.images.map((file) => ({ url: image(file) })),
        options: PRODUCT_OPTIONS.filter((option) =>
          product.variants.some((variant) => variant.options?.[option.title])
        ).map((option) => ({ id: optionIds.get(option.title)! })),
        variants: product.variants.map((variant) => ({
          title: variant.title,
          sku: variant.sku,
          options: variant.options ?? {},
          prices: [{ amount: variant.amount, currency_code: "inr" }],
        })),
        sales_channels: [{ id: salesChannelId }],
      })),
    },
  });
  logger.info("Finished seeding aquarium products.");

  const stockBySku = new Map(
    AQUARIUM_PRODUCTS.flatMap((product) =>
      product.variants.map((variant) => [variant.sku, variant.stock] as const)
    )
  );
  const { data: inventoryItems } = await query.graph({
    entity: "inventory_item",
    fields: ["id", "sku"],
  });
  await createInventoryLevelsWorkflow(container).run({
    input: {
      inventory_levels: (
        inventoryItems as Array<{ id: string; sku?: string | null }>
      ).map((item: { id: string; sku?: string | null }, index: number) => ({
        location_id: locationId,
        inventory_item_id: item.id,
        stocked_quantity: (item.sku ? stockBySku.get(item.sku) : undefined) ??
          ((index % 20) + 1),
      })),
    },
  });
  logger.info("Finished seeding inventory levels (1-20 units per variant).");
}
