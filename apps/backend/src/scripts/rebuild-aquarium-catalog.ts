/**
 * One-off migration for the existing database: remove the old apparel catalog
 * and replace it with the Scaper Choice aquarium catalogue.
 *
 *   medusa exec ./src/scripts/rebuild-aquarium-catalog.ts
 */
import type { ExecArgs } from "@medusajs/framework/types";
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils";
import {
  deleteProductCategoriesWorkflow,
  deleteProductOptionsWorkflow,
  deleteProductsWorkflow,
} from "@medusajs/medusa/core-flows";

import { createAquariumCatalog } from "../lib/aquarium-catalog";

export default async function rebuildAquariumCatalog({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);

  const { data: oldProducts } = await query.graph({
    entity: "product",
    fields: ["id"],
  });
  if (oldProducts.length) {
    logger.info(`Removing ${oldProducts.length} old product record(s)...`);
    await deleteProductsWorkflow(container).run({
      input: { ids: oldProducts.map((item) => item.id) },
    });
  }

  const { data: categories } = await query.graph({
    entity: "product_category",
    fields: ["id"],
  });
  if (categories.length) {
    logger.info(`Removing ${categories.length} old category record(s)...`);
    await deleteProductCategoriesWorkflow(container).run({
      input: categories.map((item) => item.id),
    });
  }

  const { data: options } = await query.graph({
    entity: "product_option",
    fields: ["id"],
  });
  if (options.length) {
    logger.info(`Removing ${options.length} old option record(s)...`);
    await deleteProductOptionsWorkflow(container).run({
      input: { ids: options.map((item) => item.id) },
    });
  }

  const { data: stores } = await query.graph({
    entity: "store",
    fields: ["default_sales_channel_id"],
  });
  const { data: shippingProfiles } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
  });
  const { data: locations } = await query.graph({
    entity: "stock_location",
    fields: ["id"],
  });

  await createAquariumCatalog({
    container,
    query,
    logger,
    salesChannelId: stores[0].default_sales_channel_id!,
    shippingProfileId: shippingProfiles[0].id,
    locationId: locations[0].id,
  });

  const { data: products } = await query.graph({ entity: "product", fields: ["id"] });
  const search = container.resolve(Modules.SEARCH);
  await search.ingest({
    name: "product.created",
    data: products.map((product) => ({ id: product.id })),
  } as never);
  logger.info(`Search index caught up for ${products.length} product(s).`);
}
