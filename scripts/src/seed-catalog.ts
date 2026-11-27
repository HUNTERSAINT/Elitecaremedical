import { and, eq, sql } from "drizzle-orm";
import { categoriesTable, db, pool, productsTable } from "@workspace/db";

const imageByCategory: Record<string, string> = {
  diagnostic: "/products/product-diagnostic.jpg",
  laboratory: "/products/product-lab-glassware.jpg",
  nursing: "/products/product-scrubs.jpg",
  "patient-care": "/products/product-patient-care.jpg",
  ppe: "/products/product-ppe.jpg",
  surgical: "/products/product-surgical.jpg",
  "adult-care": "/products/product-adult-care.jpg",
  microscopes: "/products/product-microscope.jpg",
  centrifuges: "/products/product-centrifuge.jpg",
  "vital-signs": "/products/product-vital-signs.jpg",
};

const categoryDefinitions = [
  ["Diagnostic Equipment", "diagnostic", "Reliable tools for clinical examination and diagnosis."],
  ["Laboratory Supplies", "laboratory", "Laboratory consumables and glassware for accurate testing."],
  ["Nursing & Uniforms", "nursing", "Professional nursing uniforms and essential ward supplies."],
  ["Patient Care", "patient-care", "Comfort, mobility, and recovery products for patient care."],
  ["Personal Protective Equipment", "ppe", "Protective equipment for healthcare workers and patients."],
  ["Surgical Supplies", "surgical", "Sterile and non-sterile supplies for theatre and procedure rooms."],
  ["Adult Care", "adult-care", "Discreet, dependable continence and adult-care products."],
  ["Microscopes & Optics", "microscopes", "Optical instruments for education, research, and diagnostics."],
  ["Centrifuges & Processing", "centrifuges", "Sample preparation equipment for modern laboratories."],
  ["Vital Signs & Monitoring", "vital-signs", "Monitoring devices for clinics, wards, and home care."],
] as const;

async function seedCatalog(): Promise<void> {
  // Remove only the synthetic products created by the former demo catalog.
  // The combined signature deliberately avoids deleting real/admin-created products.
  const removed = await db
    .delete(productsTable)
    .where(
      and(
        eq(productsTable.brand, "Elite Care"),
        sql`${productsTable.model} ~ '^EC-[0-9]{2}-[0-9]{2}$'`,
        sql`${productsTable.description} LIKE '%supplied by Elite Care Medical for clinics, hospitals, laboratories, and home care%'`,
      ),
    )
    .returning({ id: productsTable.id });

  await db
    .insert(categoriesTable)
    .values(
      categoryDefinitions.map(([name, slug, description]) => ({
        name,
        slug,
        description,
        imageUrl: imageByCategory[slug],
      })),
    )
    .onConflictDoNothing({ target: categoriesTable.slug });

  console.log(JSON.stringify({ removedDemoProducts: removed.length, categoriesMaintained: categoryDefinitions.length }));
}

seedCatalog()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
