const PHRASE = "HANG UP · DO NOT TRANSFER · DO NOT SHARE AN OTP · CALL 1930 · ";

/** Caution-tape strip above the footer. Text repeats so the slow scroll never shows a gap. */
export function CrimeTape() {
  const run = PHRASE.repeat(8);
  return (
    <div className="tape label-mono mt-24" role="note" aria-label="Hang up. Do not transfer money. Do not share an OTP. Call 1930.">
      <div className="tape-track" aria-hidden="true">
        <span>{run}</span>
        <span>{run}</span>
      </div>
    </div>
  );
}
