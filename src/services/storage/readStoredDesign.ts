import { bagRegistry } from "@/config/bags";
import { materialRegistry } from "@/config/materials";
import type { Design } from "@/domain/design";
import { parseStoredDesign } from "@/domain/designMigrations";

/** Returns null when a stored design is damaged, too new, or needs a bag that no longer exists. */
export function readStoredDesign(stored: unknown): Design | null {
  try {
    const design = parseStoredDesign(stored);
    // Unknown IDs throw here, before they can break a page.
    bagRegistry.get(design.bagId);
    materialRegistry.get(design.appearance.materialId);
    return design;
  } catch (error) {
    console.error("Could not read a stored design", error);
    return null;
  }
}
