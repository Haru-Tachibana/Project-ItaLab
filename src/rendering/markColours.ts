import { createContext } from "react";

/** Colours of the marks drawn around merchandise while editing. They never reach a saved picture. */
export interface MarkColours {
  selection: string;
  emptyFill: string;
  emptyStroke: string;
}

export const MarkColoursContext = createContext<MarkColours>({
  selection: "#ff8bb0",
  emptyFill: "#ffd8e4",
  emptyStroke: "#ee6c98",
});
