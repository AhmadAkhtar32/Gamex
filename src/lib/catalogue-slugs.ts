import type { db } from "@/db";
import { catalogueUrlReservations } from "@/db/schema";

type CatalogueKind = "product" | "build";

type CatalogueTransaction = Parameters<
  Parameters<typeof db.transaction>[0]
>[0];

export function normalizeCatalogueSlug(
  name: string,
  fallback = "product"
): string {
  return (
    name
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 100)
      .replace(/-+$/g, "") || fallback
  );
}

async function reservePath(
  tx: CatalogueTransaction,
  path: string,
  ownerId: string
): Promise<boolean> {
  const result = await tx
    .insert(catalogueUrlReservations)
    .values({
      path,
      ownerId,
    })
    .onConflictDoNothing({
      target: catalogueUrlReservations.path,
    })
    .returning({
      path: catalogueUrlReservations.path,
    });

  return result.length > 0;
}

export async function allocateCatalogueSlug(
  tx: CatalogueTransaction,
  kind: CatalogueKind,
  id: string,
  name: string
): Promise<string> {
  const prefix = `/${kind}/`;

  const legacyPath = `${prefix}${id}`;

  const legacyReserved = await reservePath(
    tx,
    legacyPath,
    id
  );

  if (!legacyReserved) {
    throw new Error(
      "Catalogue ID conflicts with an existing reserved URL."
    );
  }

  const base = normalizeCatalogueSlug(
    name,
    kind === "build" ? "gaming-pc" : "product"
  );

  for (let attempt = 1; attempt <= 10000; attempt++) {
    const slug =
      attempt === 1
        ? base
        : `${base}-${attempt}`;

    const path = `${prefix}${slug}`;

    if (path === legacyPath) {
      return slug;
    }

    const reserved = await reservePath(
      tx,
      path,
      id
    );

    if (reserved) {
      return slug;
    }
  }

  throw new Error(
    "Unable to allocate a unique catalogue slug."
  );
}