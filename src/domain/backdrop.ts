export interface Backdrop {
  id: string;
  name: string;
  /** Null leaves the background transparent. */
  colour: string | null;
  /** Scatters pale hearts and dots over the colour. */
  hasHearts: boolean;
}
