type CatalogueItem = {
  id: string;
  slug: string | null;
};

function getCataloguePath(
  kind: "product" | "build",
  item: CatalogueItem
): string {
  const slug = item.slug;

  if (!slug || !slug.trim()) {
    throw new Error(
      `Missing permanent slug for ${kind}: ${item.id}`
    );
  }

  return `/${kind}/${encodeURIComponent(slug)}`;
}

export function getProductPath(
  product: CatalogueItem
): string {
  return getCataloguePath("product", product);
}

export function getBuildPath(
  build: CatalogueItem
): string {
  return getCataloguePath("build", build);
}

export function createPermanentProductPaths(
  products: readonly CatalogueItem[]
): Map<string, string> {
  return new Map(
    products.map((product) => [
      product.id,
      getProductPath(product),
    ])
  );
}

export function createPermanentBuildPaths(
  builds: readonly CatalogueItem[]
): Map<string, string> {
  return new Map(
    builds.map((build) => [
      build.id,
      getBuildPath(build),
    ])
  );
}