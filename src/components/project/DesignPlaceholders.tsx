import { WorkArea } from "../common/WorkArea";

/** Enough for one row on wide screens. Phones show the first of them. */
const CARD_COUNT = 4;
const FACT_COUNT = 5;

/** The library before it has been read, with every part where the real cards will have it. */
export function DesignCardPlaceholders() {
  return (
    <div
      className="appears-late grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      aria-hidden="true"
    >
      {Array.from({ length: CARD_COUNT }, (_, index) => (
        <div key={index}>
          <div className="bag-backdrop stitched h-82 rounded-[2rem]" />
          <div className="mt-4 h-7 w-1/2 rounded-full bg-stage" />
          <div className="mt-1 mb-3 h-4.5 w-3/4 rounded-full bg-stage" />
          <div className="h-9 w-20 rounded-full bg-stage pointer-coarse:h-10" />
        </div>
      ))}
    </div>
  );
}

/** One design before it has been read. */
export function DesignDetailsPlaceholder() {
  return (
    <div className="appears-late" aria-hidden="true">
      <WorkArea
        stage={
          <div className="bag-backdrop stitched rounded-[2rem] p-6 sm:p-10">
            <div className="h-[40dvh] lg:h-[calc(100dvh-14rem)]" />
          </div>
        }
      >
        <div className="h-9.5 w-2/3 rounded-full bg-stage" />
        <div className="space-y-2">
          {Array.from({ length: FACT_COUNT }, (_, index) => (
            <div key={index} className="h-5 w-3/4 rounded-full bg-stage" />
          ))}
        </div>
        <div className="h-9 w-20 rounded-full bg-stage pointer-coarse:h-10" />
      </WorkArea>
    </div>
  );
}
