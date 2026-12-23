import { DESIGN_SCHEMA_VERSION, designSchema, type Design } from "./design";

type StoredDesign = Record<string, unknown>;

/** Upgrades a design by one version. The key is the version it upgrades from. */
export type DesignMigrations = Readonly<Record<number, (design: StoredDesign) => StoredDesign>>;

/** Add an entry here whenever DESIGN_SCHEMA_VERSION increases. Never edit a released one. */
export const DESIGN_MIGRATIONS: DesignMigrations = {};

function isRecord(value: unknown): value is StoredDesign {
  return typeof value === "object" && value !== null;
}

/** Brings stored data up to the given version, one step at a time. */
export function applyMigrations(
  stored: unknown,
  migrations: DesignMigrations,
  targetVersion: number,
): StoredDesign {
  if (!isRecord(stored) || typeof stored.schemaVersion !== "number") {
    throw new Error("Stored design has no schema version");
  }
  if (stored.schemaVersion > targetVersion) {
    throw new Error(`Design version ${stored.schemaVersion} is newer than this application`);
  }
  let design = stored;
  for (let version = stored.schemaVersion; version < targetVersion; version += 1) {
    const migrate = migrations[version];
    if (!migrate) {
      throw new Error(`No migration from design version ${version}`);
    }
    design = { ...migrate(design), schemaVersion: version + 1 };
  }
  return design;
}

/** Upgrades and validates a design from storage or a file. Throws when it cannot be used. */
export function parseStoredDesign(stored: unknown): Design {
  return designSchema.parse(applyMigrations(stored, DESIGN_MIGRATIONS, DESIGN_SCHEMA_VERSION));
}
