import { merchandiseRegistry } from "@/config/merchandise";
import type { LayoutTemplate } from "@/domain/layout";
import type { Strings } from "./types";

/** Finds the text for an ID from `config`. A missing one is a programming error, so it throws. */
export function nameFor<T>(names: Readonly<Record<string, T>>, id: string): T {
  const name = names[id];
  if (name === undefined) {
    throw new Error(`No text for ${id}`);
  }
  return name;
}

/** Layouts of identical items are named after the item. Mixed ones have a name of their own. */
export function layoutName({ id, arrangement }: LayoutTemplate, { names }: Strings): string {
  if (arrangement.type !== "grid") {
    return nameFor(names.mixedLayouts, id.slice(id.indexOf("/") + 1));
  }
  const { item, columns, rows } = arrangement;
  const { orientations } = merchandiseRegistry.get(item.definitionId);
  return names.gridLayout({
    item: nameFor(names.merchandise, item.definitionId),
    direction: orientations.length > 1 ? item.orientation : null,
    columns,
    rows,
  });
}

/** Designs without a name of their own are stored without one, so that the label can translate. */
export function designName({ name }: { name: string }, strings: Strings): string {
  return name || strings.designs.untitled;
}
