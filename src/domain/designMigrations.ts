import { DESIGN_SCHEMA_VERSION, designSchema, type Design } from "./design";

type StoredDesign = Record<string, unknown>;

/** Upgrades a design by one version. The key is the version it upgrades from. */
export type DesignMigrations = Readonly<Record<number, (design: StoredDesign) => StoredDesign>>;

/** Add an entry here whenever DESIGN_SCHEMA_VERSION increases. Never edit a released one. */
export const DESIGN_MIGRATIONS: DesignMigrations = {
  1: matchUntouchedColours,
  2: forgetDefaultName,
};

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

/** The colours every design started with in version 1. */
const VERSION_1_COLOURS: Readonly<Record<string, string>> = {
  body: "#FAF4E8",
  ribbon: "#F2E8DA",
  bow: "#F2E8DA",
  windowBorder: "#F2E8DA",
  lining: "#FAF4E8",
};

/**
 * Version 2 lets parts share the colour of the body. Designs that still have all their first
 * colours get this, so that they behave like new ones. Any others keep exactly what they show.
 */
function matchUntouchedColours(design: StoredDesign): StoredDesign {
  const { appearance } = design;
  if (!isRecord(appearance) || !isRecord(appearance.colours)) {
    return design;
  }
  const { colours } = appearance;
  const isUntouched = Object.entries(VERSION_1_COLOURS).every(
    ([role, colour]) => colours[role] === colour,
  );
  if (!isUntouched) {
    return design;
  }
  const matching = { ribbon: null, bow: null, windowBorder: null, lining: null };
  return { ...design, appearance: { ...appearance, colours: { ...colours, ...matching } } };
}

/** Version 2 stored this label as the name of every new design. */
const VERSION_2_DEFAULT_NAME = "未命名痛包";

/** Version 3 leaves designs without a name, so that each language can show its own label. */
function forgetDefaultName(design: StoredDesign): StoredDesign {
  return design.name === VERSION_2_DEFAULT_NAME ? { ...design, name: "" } : design;
}
