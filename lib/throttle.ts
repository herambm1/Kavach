/**
 * Decide whether to spend a Detectif credit on this chunk (DETECTIF.md "How Kavach uses it"):
 * on window 2 (the first 20 s), then every 2nd chunk, and always when Gemini was already suspicious.
 * `chunkIndex` is zero-based; window 2 is the chunk with index 1.
 */
export function shouldRunVoiceCheck(chunkIndex: number, lastScamScore: number): boolean {
  if (chunkIndex < 1) return false; // need two chunks to form a 20 s window
  if (lastScamScore >= 0.3) return true;
  return chunkIndex % 2 === 1;
}
