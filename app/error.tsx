"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="inner">
      <h1>Projects unavailable.</h1>
      <p>
        The content source could not be reached or returned unexpected fields.
      </p>
      <button className="action mt-6" onClick={reset}>
        Try again
      </button>
    </section>
  );
}
