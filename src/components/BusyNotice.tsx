/** Shown when the API answers 429 (too many requests). */
export function BusyNotice() {
  return (
    <p role="alert" className="notice">
      We are busy right now. Please wait a moment and try again.
    </p>
  );
}
