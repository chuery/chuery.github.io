type CurvedTextProps = {
  text: string
  radius: number
  startAngle: number
  endAngle: number
  color: string
  fontSize: number
  /** Multiplier on the per-character angular step; 1 = fills startAngle..endAngle, 0.5 = half the spacing. */
  spacing?: number
}

/**
 * Lays out one <span> per character along a circular arc.
 * Angles follow the unit-circle convention: 0deg = right, 90deg = top, 180deg = left.
 */
export default function CurvedText({
  text,
  radius,
  startAngle,
  endAngle,
  color,
  fontSize,
  spacing = 1,
}: CurvedTextProps) {
  const chars = text.split('')
  const naturalStep = chars.length > 1 ? (endAngle - startAngle) / (chars.length - 1) : 0
  const step = naturalStep * spacing
  const midAngle = (startAngle + endAngle) / 2
  const midIndex = (chars.length - 1) / 2

  return (
    <div style={{ position: 'relative', width: radius * 2, height: radius * 1.05, pointerEvents: 'none' }}>
      {chars.map((char, i) => {
        const angle = midAngle + (i - midIndex) * step
        const rad = (angle * Math.PI) / 180
        const x = radius + radius * Math.cos(rad)
        const y = radius - radius * Math.sin(rad)
        const rotation = 90 - angle

        return (
          <span
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
              color,
              fontSize,
              fontFamily: 'Figtree, system-ui, sans-serif',
              whiteSpace: 'pre',
            }}
          >
            {char}
          </span>
        )
      })}
    </div>
  )
}
