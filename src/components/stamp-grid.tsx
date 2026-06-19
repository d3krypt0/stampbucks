interface StampGridProps {
  stampCount: number
  stampsRequired: number
  primaryColor: string
  secondaryColor: string
}

export function StampGrid({ stampCount, stampsRequired, primaryColor, secondaryColor }: StampGridProps) {
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(stampsRequired, 5)}, 1fr)` }}>
      {Array.from({ length: stampsRequired }).map((_, i) => (
        <div
          key={i}
          className="aspect-square rounded-full flex items-center justify-center text-lg transition-all"
          style={
            i < stampCount
              ? { background: secondaryColor, border: `2px solid ${primaryColor}` }
              : { border: '2px dashed rgba(255,255,255,0.3)' }
          }
        >
          {i < stampCount ? '☕' : ''}
        </div>
      ))}
    </div>
  )
}
