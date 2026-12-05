"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";

/** Renders a QR code as inline SVG so the family phone can open the ntfy topic by scanning. */
export function QrCode({ value, label }: { value: string; label: string }) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    let live = true;
    QRCode.toString(value, { type: "svg", margin: 1, color: { dark: "#141414", light: "#F4F1EA" } })
      .then((s) => live && setSvg(s))
      .catch(() => live && setSvg(""));
    return () => {
      live = false;
    };
  }, [value]);
  if (!svg) return null;
  return <div role="img" aria-label={label} className="h-40 w-40 border border-rule" dangerouslySetInnerHTML={{ __html: svg }} />;
}
