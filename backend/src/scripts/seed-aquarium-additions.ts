/**
 * Extra catalogue data for storefront previews: CO2, fertilisers, lily pipes,
 * sand/gravel and filter media. Names, prices and photos follow aquazones.in.
 *
 *   medusa exec ./src/scripts/seed-aquarium-additions.ts
 *
 * Handles are deterministic, so re-running skips anything already created.
 */
import {
  createInventoryLevelsWorkflow,
  createProductCategoriesWorkflow,
  createProductOptionsWorkflow,
  createProductsWorkflow,
} from '@medusajs/medusa/core-flows'
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
  ProductStatus,
} from '@medusajs/framework/utils'
import type { ExecArgs } from '@medusajs/framework/types'

type Addition = {
  title: string
  handle: string
  category: string
  photo: string
  amount: number
  sku: string
  description: string
  stock: number
}

const CATEGORIES = [
  'CO2',
  'Fertilizers & Additives',
  'Lily Pipes',
  'Sand & Gravel',
]

const ADDITIONS: Addition[] = [
  {
    title: 'CO2 Drop Checker Glass with Solution',
    handle: 'az-co2-drop-checker-combo',
    category: 'CO2',
    photo: 'co2-drop-checker-combo.jpg',
    amount: 600,
    sku: 'AZ-CO2-DROPCHECK',
    description:
      'Glass CO2 drop checker with 4 dKH indicator solution for monitoring CO2 in planted aquariums.',
    stock: 24,
  },
  {
    title: 'Aquario Neo CO2 Diffuser Normal',
    handle: 'az-aquario-neo-co2-diffuser',
    category: 'CO2',
    photo: 'aquario-neo-co2-diffuser.jpg',
    amount: 750,
    sku: 'AZ-CO2-NEO-DIFFUSER',
    description:
      'Fine ceramic CO2 diffuser that produces a steady mist of micro bubbles for planted tanks.',
    stock: 18,
  },
  {
    title: 'Mufan Dual Gauge CO2 Regulator',
    handle: 'az-mufan-dual-gauge-regulator',
    category: 'CO2',
    photo: 'mufan-dual-gauge-regulator.jpg',
    amount: 3590,
    sku: 'AZ-CO2-MUFAN-REG',
    description:
      'Dual gauge regulator with solenoid and bubble counter for pressurised CO2 systems.',
    stock: 8,
  },
  {
    title: 'CO2 Cylinder 2 Ltr Kit with Dual Gauge',
    handle: 'az-co2-cylinder-2l-kit',
    category: 'CO2',
    photo: 'co2-cylinder-2l-kit.jpg',
    amount: 8850,
    sku: 'AZ-CO2-CYL-2L-KIT',
    description:
      'Complete 2 litre CO2 cylinder kit with dual gauge regulator for medium to large aquariums.',
    stock: 6,
  },
  {
    title: '2Hr Aquarist APT Jazz 54 Capsules',
    handle: 'az-2hr-apt-jazz',
    category: 'Fertilizers & Additives',
    photo: '2hr-apt-jazz.jpg',
    amount: 3150,
    sku: 'AZ-FERT-APT-JAZZ',
    description:
      'Slow release root fertiliser capsules for heavy root feeding plants.',
    stock: 14,
  },
  {
    title: 'Aqua Matsya GH Booster',
    handle: 'az-aqua-matsya-gh-booster',
    category: 'Fertilizers & Additives',
    photo: 'aqua-matsya-gh-booster.jpg',
    amount: 499,
    sku: 'AZ-FERT-GH-BOOSTER',
    description:
      'Raises general hardness and supplies calcium and magnesium for planted tanks and shrimp.',
    stock: 30,
  },
  {
    title: 'Easy Life Nano Plant 25ml',
    handle: 'az-easy-life-nano-plant',
    category: 'Fertilizers & Additives',
    photo: 'easy-life-nano-plant.jpg',
    amount: 488,
    sku: 'AZ-FERT-NANO-PLANT',
    description:
      'Concentrated all-in-one plant nutrition in a small bottle for nano tanks.',
    stock: 22,
  },
  {
    title: 'Masterline Root Caps 60 Pcs',
    handle: 'az-masterline-root-caps',
    category: 'Fertilizers & Additives',
    photo: 'masterline-root-caps.jpg',
    amount: 1499,
    sku: 'AZ-FERT-ROOT-CAPS',
    description:
      'Slow release root tablets for Cryptocoryne, Amazon swords and other heavy feeders.',
    stock: 16,
  },
  {
    title: 'Aquario Neo Flow Premium V2 M 13mm',
    handle: 'az-aquario-neo-flow-premium-m',
    category: 'Lily Pipes',
    photo: 'aquario-neo-flow-premium-m.webp',
    amount: 4150,
    sku: 'AZ-LILY-NEO-FLOW-M',
    description:
      'Premium glass lily pipe outflow with a soft spread flow for 13mm canister hoses.',
    stock: 7,
  },
  {
    title: 'AQUAPRO Lily Pipe with Skimmer 17mm',
    handle: 'az-aquapro-lily-pipe-skimmer-17mm',
    category: 'Lily Pipes',
    photo: 'aquapro-lily-pipe-skimmer-17mm.webp',
    amount: 1590,
    sku: 'AZ-LILY-AQUAPRO-SKIM-17',
    description:
      'Glass lily pipe with surface skimmer that keeps the water surface clean.',
    stock: 11,
  },
  {
    title: 'Greenosis Glass Lily Pipe Spin Outflow 13mm',
    handle: 'az-greenosis-lily-spin-outflow',
    category: 'Lily Pipes',
    photo: 'greenosis-lily-spin-outflow.jpg',
    amount: 990,
    sku: 'AZ-LILY-GREENOSIS-SPIN',
    description:
      'Spin type glass outflow that creates a gentle rotating flow for a natural look.',
    stock: 13,
  },
  {
    title: 'NAG Crystal Sand 2.5 Kg',
    handle: 'az-nag-crystal-sand',
    category: 'Sand & Gravel',
    photo: 'nag-crystal-sand.jpg',
    amount: 790,
    sku: 'AZ-SAND-NAG-CRYSTAL',
    description:
      'Fine natural crystal sand for planted tank substrates and clean aquascape layouts.',
    stock: 20,
  },
  {
    title: 'Greenosis Rainforest Hylea Sand 2.5 Kg',
    handle: 'az-greenosis-hylea-sand',
    category: 'Sand & Gravel',
    photo: 'greenosis-hylea-sand.jpg',
    amount: 990,
    sku: 'AZ-SAND-GREENOSIS-HYLEA',
    description:
      'Warm brown natural sand that gives a planted tank a rainforest stream bed look.',
    stock: 15,
  },
  {
    title: 'Shizuka Akadama Soil 2.5 L',
    handle: 'az-shizuka-akadama-soil',
    category: 'Sand & Gravel',
    photo: 'shizuka-akadama-soil.jpg',
    amount: 850,
    sku: 'AZ-SAND-AKADAMA-2L',
    description:
      'Natural Akadama granular soil for aquascaping, in a fine 2 to 5 mm grain size.',
    stock: 12,
  },
  {
    title: 'Seachem Matrix Filter Media',
    handle: 'az-seachem-matrix',
    category: 'Filters',
    photo: 'seachem-matrix.jpg',
    amount: 650,
    sku: 'AZ-FILTER-SEACHEM-MATRIX',
    description:
      'Highly porous biological filter media with a large surface area for beneficial bacteria.',
    stock: 25,
  },
]

export default async function seedAquariumAdditions({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data: salesChannels } = await query.graph({
    entity: 'sales_channel',
    fields: ['id'],
  })
  const { data: shippingProfiles } = await query.graph({
    entity: 'shipping_profile',
    fields: ['id'],
  })
  const { data: locations } = await query.graph({
    entity: 'stock_location',
    fields: ['id'],
  })
  const { data: stores } = await query.graph({
    entity: 'store',
    fields: ['supported_currencies.currency_code'],
  })

  const salesChannel = salesChannels[0]
  const shippingProfile = shippingProfiles[0]
  const location = locations[0]
  const currencyCodes: string[] = (stores[0]?.supported_currencies ?? [])
    .map((currency) => currency?.currency_code)
    .filter((code): code is string => Boolean(code))

  if (!salesChannel || !shippingProfile || !location || !currencyCodes.length) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      'Missing store prerequisites for aquarium additions'
    )
  }

  const { data: existingCategories } = await query.graph({
    entity: 'product_category',
    fields: ['id', 'name'],
  })
  const missingCategories = CATEGORIES.filter(
    (name) => !existingCategories.some((category) => category.name === name)
  )
  if (missingCategories.length) {
    await createProductCategoriesWorkflow(container).run({
      input: {
        product_categories: missingCategories.map((name) => ({
          name,
          is_active: true,
        })),
      },
    })
  }

  const { data: allCategories } = await query.graph({
    entity: 'product_category',
    fields: ['id', 'name'],
  })
  const categoryIds = new Map(
    allCategories.map((category) => [category.name, category.id])
  )

  const { data: optionRows } = await query.graph({
    entity: 'product_option',
    fields: ['id', 'title'],
    filters: { is_exclusive: false },
  })
  let configuration = optionRows.find((option) => option.title === 'Configuration')
  if (!configuration) {
    await createProductOptionsWorkflow(container).run({
      input: {
        product_options: [{ title: 'Configuration', values: ['Standard'] }],
      },
    })
    const { data: refreshed } = await query.graph({
      entity: 'product_option',
      fields: ['id', 'title'],
      filters: { is_exclusive: false },
    })
    configuration = refreshed.find((option) => option.title === 'Configuration')
  }

  const { data: existingProducts } = await query.graph({
    entity: 'product',
    fields: ['handle'],
  })
  const takenHandles = new Set(
    existingProducts.map((product) => product.handle).filter(Boolean)
  )
  const pending = ADDITIONS.filter((item) => !takenHandles.has(item.handle))

  if (!pending.length) {
    logger.info('All aquarium additions already exist.')
    return
  }

  await createProductsWorkflow(container).run({
    input: {
      products: pending.map((item) => {
        const url = `/products/${item.photo}`
        return {
          title: item.title,
          handle: item.handle,
          description: item.description,
          status: ProductStatus.PUBLISHED,
          thumbnail: url,
          images: [{ url }],
          category_ids: [categoryIds.get(item.category)!],
          shipping_profile_id: shippingProfile.id,
          sales_channels: [{ id: salesChannel.id }],
          options: [{ id: configuration!.id }],
          variants: [
            {
              title: 'Standard',
              sku: item.sku,
              options: { Configuration: 'Standard' },
              prices: currencyCodes.map((currency_code) => ({
                amount: item.amount,
                currency_code,
              })),
            },
          ],
        }
      }),
    },
  })

  const stockBySku = new Map(pending.map((item) => [item.sku, item.stock]))
  const { data: inventoryItems } = await query.graph({
    entity: 'inventory_item',
    fields: ['id', 'sku'],
  })
  const additionSkus = new Set(pending.map((item) => item.sku))
  const newItems = inventoryItems.filter((item) =>
    item.sku ? additionSkus.has(item.sku) : false
  )
  if (newItems.length) {
    await createInventoryLevelsWorkflow(container).run({
      input: {
        inventory_levels: newItems.map((item) => ({
          location_id: location.id,
          inventory_item_id: item.id,
          stocked_quantity: stockBySku.get(item.sku as string) ?? 10,
        })),
      },
    })
  }

  const search = container.resolve(Modules.SEARCH)
  const { data: allProducts } = await query.graph({
    entity: 'product',
    fields: ['id'],
  })
  for (let start = 0; start < allProducts.length; start += 25) {
    await search.ingest({
      name: 'product.created',
      data: allProducts.slice(start, start + 25).map((product) => ({ id: product.id })),
    } as never)
  }

  logger.info(`Created ${pending.length} aquarium product(s).`)
}
