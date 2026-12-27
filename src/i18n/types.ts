import type { Orientation } from "@/domain/merchandise";

/** Everything a language has to provide. Chinese is the reference that defines the shape. */
export type Strings = typeof import("./zh-CN").strings;

export interface GridDescription {
  item: string;
  /** Null when the item can only be placed one way. */
  direction: Orientation | null;
  columns: number;
  rows: number;
}
