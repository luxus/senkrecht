declare module "opentype.js/dist/opentype.mjs" {
  export type PathCommand = {
    type: string;
    x?: number;
    y?: number;
    x1?: number;
    y1?: number;
    x2?: number;
    y2?: number;
  };

  export class Path {
    commands: PathCommand[];
    moveTo(x: number, y: number): void;
    lineTo(x: number, y: number): void;
    quadraticCurveTo(x1: number, y1: number, x: number, y: number): void;
    curveTo(x1: number, y1: number, x2: number, y2: number, x: number, y: number): void;
    close(): void;
  }

  export type Glyph = {
    name: string | null;
    unicode?: number;
    advanceWidth: number;
    path: Path;
    getBoundingBox(): { x1: number; y1: number; x2: number; y2: number };
  };

  export type Font = {
    unitsPerEm: number;
    ascender: number;
    descender: number;
    tables: Record<string, unknown>;
    names: Record<string, Record<string, Record<string, string> | undefined> | undefined>;
    charToGlyph(ch: string): Glyph;
    getEnglishName(key: string): string | null;
    toArrayBuffer(): ArrayBuffer;
  };

  export function parse(buffer: ArrayBuffer): Font;
}
