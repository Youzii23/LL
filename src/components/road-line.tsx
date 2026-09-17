import { cn } from '@/lib/utils'

export type RoadState =
  | 'default'
  | 'hover'
  | 'selected'
  | 'editing'
  | 'done-before-save'
  | 'done'

interface DeviationMarker {
  /** Position along the line, 0–1. */
  at: number
  kind?: 'overlap' | 'gap'
}

interface RoadLineProps {
  state?: RoadState
  /** The road class's own data-driven color (defaults to the RoSy blue). */
  baseColor?: string
  height?: number
  /** Draw a white "casing" seam between the base color and any overlay, so overlays never disappear into a same-hued base. */
  casing?: boolean
  /** Restrict the hover/selection overlay to part of the line, e.g. [0, 0.55]. */
  overlayRange?: [number, number]
  showStationLabel?: boolean
  deviation?: DeviationMarker
  className?: string
}

const HOVER = 'var(--color-road-hover)'
const HALO = 'var(--color-road-selected)'
const DEVIATION = 'var(--color-road-deviation)'
const DONE = 'var(--color-road-done)'
const DANGER = 'var(--color-road-danger)'

export function RoadLine({
  state = 'default',
  baseColor = 'var(--color-road)',
  height = 48,
  casing = false,
  overlayRange = [0, 1],
  showStationLabel = false,
  deviation,
  className,
}: RoadLineProps) {
  const w = 280
  const y = height / 2
  const x1 = 14
  const x2 = w - 14
  const lerp = (t: number) => x1 + (x2 - x1) * t
  const [ox1, ox2] = overlayRange.map(lerp)

  const isEditing = state === 'editing'
  const isSelected = state === 'selected' || isEditing
  const isDoneBeforeSave = state === 'done-before-save'
  const isDone = state === 'done'

  const baseStroke = isDone ? DONE : isDoneBeforeSave ? DEVIATION : baseColor

  return (
    <svg
      viewBox={`0 0 ${w} ${height}`}
      height={height}
      className={cn('w-full', className)}
      role="img"
      aria-label={`Centerlinje, tilstand: ${state}`}
    >
      {isSelected && (
        <line
          x1={x1}
          y1={y}
          x2={x2}
          y2={y}
          stroke={HALO}
          strokeOpacity={isEditing ? 0.28 : 0.3}
          strokeWidth={isEditing ? 10 : 13}
          strokeLinecap="round"
        />
      )}

      {casing && state === 'hover' && (
        <line x1={ox1} y1={y} x2={ox2} y2={y} stroke="white" strokeWidth={7} strokeLinecap="round" />
      )}
      {casing && isSelected && (
        <line x1={x1} y1={y} x2={x2} y2={y} stroke="white" strokeWidth={isEditing ? 6 : 8} strokeLinecap="round" />
      )}

      <line
        x1={x1}
        y1={y}
        x2={x2}
        y2={y}
        stroke={baseStroke}
        strokeWidth={isEditing ? 3.5 : 4}
        strokeDasharray={isEditing ? '7 5' : isDoneBeforeSave ? '9 5' : undefined}
        strokeLinecap="round"
      />

      {state === 'hover' && (
        <line
          x1={ox1}
          y1={ox2 === ox1 ? y : y}
          x2={ox2}
          y2={y}
          stroke={HOVER}
          strokeOpacity={0.7}
          strokeWidth={9}
          strokeLinecap="round"
        />
      )}

      {isEditing && (
        <>
          <circle cx={x1} cy={y} r={5} fill="#2563EB" />
          <circle cx={x2} cy={y} r={5} fill="#2563EB" />
          {showStationLabel && (
            <text x={x1 - 4} y={y - 16} fontSize="10" fill="var(--muted-foreground)">
              St. 0
            </text>
          )}
        </>
      )}

      {deviation && deviation.kind !== 'gap' && (
        <g>
          <circle cx={lerp(deviation.at)} cy={y} r={12} fill={DEVIATION} />
          <circle cx={lerp(deviation.at) - 4} cy={y} r={3.6} fill="none" stroke="white" strokeWidth={1.6} />
          <circle cx={lerp(deviation.at) + 4} cy={y} r={3.6} fill="none" stroke="white" strokeWidth={1.6} />
        </g>
      )}
      {deviation?.kind === 'gap' && (
        <g>
          <circle cx={lerp(deviation.at)} cy={y} r={13} fill={DANGER} />
          <path
            d={`M ${lerp(deviation.at) - 7} ${y} h14 M ${lerp(deviation.at) - 7} ${y - 4} v8 M ${lerp(deviation.at) + 7} ${y - 4} v8`}
            stroke="white"
            strokeWidth={1.6}
          />
        </g>
      )}
    </svg>
  )
}
