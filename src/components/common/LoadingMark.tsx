/** Fills the page until the application itself is ready. Pages have placeholders of their own. */
export function LoadingMark() {
  return (
    <div className="appears-late grid place-items-center py-32">
      <img src="/logo.svg" alt="" className="size-20 motion-safe:animate-bounce" />
    </div>
  );
}
