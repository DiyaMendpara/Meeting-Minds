interface Point {
  label: string
  value: number
  color?: string
}

export function AreaTrendChart({ points }: { points: Point[] }) {
  const maxValue = Math.max(...points.map((point) => point.value), 1)
  const width = 320
  const height = 140
  const stepX = width / Math.max(points.length - 1, 1)
  const line = points
    .map((point, index) => {
      const x = index * stepX
      const y = height - (point.value / maxValue) * (height - 24) - 12
      return `${x},${y}`
    })
    .join(" ")

  const area = `${line} ${width},${height} 0,${height}`

  return (
    <div className="space-y-3">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-40 w-full">
        <defs>
          <linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.38" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.04" />
          </linearGradient>
        </defs>
        <polygon points={area} fill="url(#areaFill)" />
        <polyline
          fill="none"
          stroke="var(--primary)"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={line}
        />
      </svg>
      <div className="grid grid-cols-4 gap-2 text-xs text-muted-foreground">
        {points.map((point) => (
          <div key={point.label} className="rounded-lg bg-muted/40 px-2 py-1 text-center">
            <div>{point.label}</div>
            <div className="font-semibold text-foreground">{point.value}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function DonutChart({ points }: { points: Point[] }) {
  const total = points.reduce((sum, point) => sum + point.value, 0) || 1
  let current = 0

  const segments = points.map((point) => {
    const start = (current / total) * 100
    current += point.value
    return {
      ...point,
      size: (point.value / total) * 100,
      start,
    }
  })

  const background = segments
    .map((segment) => `${segment.color || "var(--primary)"} ${segment.start}% ${segment.start + segment.size}%`)
    .join(", ")

  return (
    <div className="flex items-center gap-6">
      <div
        className="relative size-36 rounded-full"
        style={{ background: `conic-gradient(${background})` }}
      >
        <div className="absolute inset-5 rounded-full bg-background/95" />
        <div className="absolute inset-0 flex items-center justify-center text-center">
          <div>
            <div className="text-2xl font-semibold">{total}</div>
            <div className="text-xs text-muted-foreground">Total</div>
          </div>
        </div>
      </div>
      <div className="space-y-3 text-sm">
        {segments.map((segment) => (
          <div key={segment.label} className="flex items-center gap-3">
            <span className="size-3 rounded-full" style={{ backgroundColor: segment.color || "var(--primary)" }} />
            <span className="min-w-[110px]">{segment.label}</span>
            <span className="font-semibold">{segment.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
