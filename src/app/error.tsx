'use client';

// Shown when the shop cannot reach the store API. No technical detail is shown to visitors.
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <>
      <h1>We could not load this page</h1>
      <p>The store is busy or briefly unavailable. Please try again in a moment.</p>
      <p>
        <button type="button" className="button" onClick={reset}>
          Try again
        </button>
      </p>
    </>
  );
}
