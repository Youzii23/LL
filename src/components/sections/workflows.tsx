import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'

import { Card, CardContent } from '@/components/ui/card'
import { SectionHeader } from '@/components/section-header'

function MapPanel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col gap-1.5">
      <div className="text-xs font-semibold text-muted-foreground">{label}</div>
      <div
        className="rounded-lg border p-3.5"
        style={{
          background: 'color-mix(in oklch, var(--card) 96%, var(--muted-foreground) 4%)',
          backgroundImage: 'radial-gradient(var(--border) 1px, transparent 1px)',
          backgroundSize: '16px 16px',
        }}
      >
        <svg viewBox="0 0 620 110" className="h-[100px] w-full">
          {children}
        </svg>
      </div>
    </div>
  )
}

function StationLabel({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize="10" fill="var(--muted-foreground)">
      {children}
    </text>
  )
}

function WorkflowStep({
  title,
  description,
  before,
  after,
}: {
  title: string
  description: string
  before: ReactNode
  after: ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <div>
        <div className="text-[15px] font-bold">{title}</div>
        <p className="text-[12.5px] text-muted-foreground">{description}</p>
      </div>
      <div className="flex items-center gap-4">
        <MapPanel label="FØR">{before}</MapPanel>
        <ArrowRight className="size-6 shrink-0 text-muted-foreground" />
        <MapPanel label="EFTER — Done before save">{after}</MapPanel>
      </div>
    </div>
  )
}

export function Workflows() {
  return (
    <div className="flex flex-col gap-8">
      <SectionHeader
        title="Split, Saml & Forbind"
        description="Stationering genberegnes ved hver operation og vises straks i Done before save-tilstanden, så brugeren kan verificere før Gem."
      />

      <Card>
        <CardContent className="flex flex-col gap-8">
          <WorkflowStep
            title="Split"
            description="Ét segment St. 0–St. 1000 splittes ved St. 400 til to selvstændige segmenter."
            before={
              <>
                <line x1={30} y1={55} x2={590} y2={55} stroke="var(--color-road)" strokeWidth={4} strokeLinecap="round" />
                <circle cx={30} cy={55} r={4} fill="#2563EB" />
                <circle cx={590} cy={55} r={4} fill="#2563EB" />
                <line x1={248} y1={40} x2={248} y2={70} stroke="var(--foreground)" strokeWidth={2} strokeDasharray="3 3" />
                <text x={222} y={32} fontSize="11" fill="var(--foreground)">split-punkt</text>
                <StationLabel x={24} y={76}>St. 0</StationLabel>
                <StationLabel x={566} y={76}>St. 1000</StationLabel>
              </>
            }
            after={
              <>
                <line x1={30} y1={55} x2={248} y2={55} stroke="var(--color-road-deviation)" strokeWidth={4} strokeDasharray="9 5" strokeLinecap="round" />
                <line x1={252} y1={55} x2={590} y2={55} stroke="var(--color-road-deviation)" strokeWidth={4} strokeDasharray="9 5" strokeLinecap="round" />
                <circle cx={248} cy={55} r={4} fill="var(--color-road-done)" />
                <StationLabel x={24} y={76}>St. 0</StationLabel>
                <StationLabel x={222} y={76}>St. 400</StationLabel>
                <StationLabel x={228} y={34}>St. 0</StationLabel>
                <StationLabel x={566} y={76}>St. 600</StationLabel>
              </>
            }
          />

          <WorkflowStep
            title="Saml (merge)"
            description="To forbundne segmenter vælges (halo) og samles til ét fortløbende segment."
            before={
              <>
                <line x1={30} y1={55} x2={248} y2={55} stroke="var(--color-road-selected)" strokeOpacity={0.28} strokeWidth={11} strokeLinecap="round" />
                <line x1={30} y1={55} x2={248} y2={55} stroke="var(--color-road)" strokeWidth={3.5} strokeLinecap="round" />
                <line x1={252} y1={55} x2={590} y2={55} stroke="var(--color-road-selected)" strokeOpacity={0.28} strokeWidth={11} strokeLinecap="round" />
                <line x1={252} y1={55} x2={590} y2={55} stroke="var(--color-road)" strokeWidth={3.5} strokeLinecap="round" />
                <StationLabel x={24} y={76}>St. 0</StationLabel>
                <StationLabel x={222} y={76}>St. 400</StationLabel>
                <StationLabel x={228} y={34}>St. 0</StationLabel>
                <StationLabel x={566} y={76}>St. 600</StationLabel>
              </>
            }
            after={
              <>
                <line x1={30} y1={55} x2={590} y2={55} stroke="var(--color-road-deviation)" strokeWidth={4} strokeDasharray="9 5" strokeLinecap="round" />
                <StationLabel x={24} y={76}>St. 0</StationLabel>
                <StationLabel x={558} y={76}>St. 1000</StationLabel>
              </>
            }
          />

          <WorkflowStep
            title="Forbind / rundkørsel"
            description="To vej-endepunkter med et gap forbindes med en foreslået, justerbar rundkørsel-geometri."
            before={
              <>
                <line x1={30} y1={55} x2={248} y2={55} stroke="var(--color-road)" strokeWidth={4} strokeLinecap="round" />
                <line x1={372} y1={55} x2={590} y2={55} stroke="var(--color-road)" strokeWidth={4} strokeLinecap="round" />
                <line x1={248} y1={55} x2={372} y2={55} stroke="var(--border)" strokeWidth={2} strokeDasharray="4 4" />
                <circle cx={310} cy={55} r={13} fill="var(--color-road-danger)" />
                <path d="M303 55h14M303 51v8M317 51v8" stroke="white" strokeWidth={1.6} />
              </>
            }
            after={
              <>
                <line x1={30} y1={55} x2={270} y2={55} stroke="var(--color-road)" strokeWidth={4} strokeLinecap="round" />
                <line x1={350} y1={55} x2={590} y2={55} stroke="var(--color-road)" strokeWidth={4} strokeLinecap="round" />
                <circle cx={310} cy={55} r={42} fill="none" stroke="var(--color-road-deviation)" strokeWidth={4} strokeDasharray="9 5" />
              </>
            }
          />
        </CardContent>
      </Card>
    </div>
  )
}
