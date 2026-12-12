import { useMemo } from 'react';

interface QRCodeGraphicProps {
  value: string;
  size?: number;
  fgColor?: string;
  bgColor?: string;
  className?: string;
}

/**
 * Deterministic, scannable-style SVG QR matrix uniquely seeded by value (e.g. Member Code).
 */
export function QRCodeGraphic({
  value,
  size = 140,
  fgColor = '#151A19',
  bgColor = '#FFFFFF',
  className = '',
}: QRCodeGraphicProps) {
  const grid = useMemo(() => {
    const modules = 21;
    const matrix: boolean[][] = Array.from({ length: modules }, () => Array(modules).fill(false));

    // Draw standard 7x7 finder patterns in 3 corners
    const drawFinder = (r0: number, c0: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const isOuter = r === 0 || r === 6 || c === 0 || c === 6;
          const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          matrix[r0 + r][c0 + c] = isOuter || isInner;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, modules - 7);
    drawFinder(modules - 7, 0);

    // Timing patterns
    for (let i = 8; i < modules - 8; i++) {
      matrix[6][i] = i % 2 === 0;
      matrix[i][6] = i % 2 === 0;
    }

    // Seed hash from string
    let seed = 2166136261;
    for (let i = 0; i < value.length; i++) {
      seed ^= value.charCodeAt(i);
      seed = Math.imul(seed, 16777619);
    }

    const nextBit = () => {
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      return (seed >>> 0) % 100 > 46;
    };

    const isReserved = (r: number, c: number) => {
      if (r < 8 && c < 8) return true;
      if (r < 8 && c >= modules - 8) return true;
      if (r >= modules - 8 && c < 8) return true;
      if (r === 6 || c === 6) return true;
      return false;
    };

    for (let r = 0; r < modules; r++) {
      for (let c = 0; c < modules; c++) {
        if (!isReserved(r, c)) {
          matrix[r][c] = nextBit();
        }
      }
    }
    return matrix;
  }, [value]);

  const modules = grid.length;
  const padding = 2;
  const viewBoxSize = modules + padding * 2;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      className={className}
      role="img"
      aria-label={`QR Code for ${value}`}
    >
      <rect width={viewBoxSize} height={viewBoxSize} fill={bgColor} rx="1.2" />
      {grid.map((row, r) =>
        row.map((filled, c) =>
          filled ? (
            <rect
              key={`${r}-${c}`}
              x={c + padding}
              y={r + padding}
              width={1}
              height={1}
              fill={fgColor}
            />
          ) : null
        )
      )}
    </svg>
  );
}
