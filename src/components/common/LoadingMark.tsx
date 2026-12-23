/** Fills the page for the moment it takes to read from storage. */
export function LoadingMark() {
  return (
    <div className="grid place-items-center py-32">
      <img src="/logo.svg" alt="" className="size-20 motion-safe:animate-bounce" />
    </div>
  );
}
