/** The lime full stop from the logo. Closes every heading. */
export function Dot() {
  // The word joiner keeps the dot on the same line as the last word.
  return (
    <>
      {"\u2060"}
      <span className="dot" aria-hidden="true" />
    </>
  );
}
