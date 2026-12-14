import { blockViewBox, type Block } from "@/lib/layout-text";

export function Specimen({
  block,
  refWidth,
  copper,
  label,
  px,
}: {
  block: Block;
  refWidth: number;
  copper: boolean;
  label: string;
  px?: number;
}) {
  const pad = block.em * 0.08;
  const vb = blockViewBox(block, pad);
  const pct = Math.min(100, Math.max(12, (Math.max(block.width, 1) / refWidth) * 100));
  const pxPerUnit = px ? px / block.em : null;
  return (
    <svg
      viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
      role="img"
      aria-label={label}
      className={pxPerUnit ? "block max-w-none" : "block h-auto max-w-full"}
      style={
        pxPerUnit
          ? { width: vb.w * pxPerUnit, height: vb.h * pxPerUnit }
          : { width: `${pct}%` }
      }
    >
      <g transform="scale(1,-1)">
        {block.lines.map((line, i) => (
          <g
            key={i}
            transform={`translate(${line.shift} ${line.baseline}) scale(${line.scale})`}
            fill="currentColor"
            className={i === 1 && copper ? "text-copper" : undefined}
          >
            {line.glyphs.map((glyph, j) => (
              <path key={j} d={glyph.d} transform={`translate(${glyph.x} 0)`} />
            ))}
          </g>
        ))}
      </g>
    </svg>
  );
}
