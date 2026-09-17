import {
  ArrowLeftRight,
  Circle,
  Combine,
  Eraser,
  Layers,
  MessageSquare,
  MousePointer2,
  PenLine,
  Scissors,
  SquareDashedMousePointer,
  Trash2,
  X,
  ZoomIn,
} from 'lucide-react'
import type { ReactNode } from 'react'

import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { SectionHeader } from '@/components/section-header'
import { cn } from '@/lib/utils'

function RailIcon({ children, active }: { children: ReactNode; active?: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        'flex size-10 items-center justify-center rounded-md text-foreground/70 transition-colors hover:bg-accent',
        active && 'bg-road/10 text-road',
      )}
    >
      {children}
    </button>
  )
}

function ActionButton({
  icon,
  label,
  danger,
  active,
}: {
  icon: ReactNode
  label: string
  danger?: boolean
  active?: boolean
}) {
  return (
    <button
      type="button"
      className={cn(
        'flex flex-col items-center gap-1 rounded-lg px-3.5 py-2 transition-colors hover:bg-accent',
        active && 'bg-road/10',
      )}
    >
      <span className={cn('text-foreground/70', danger && 'text-road-danger', active && 'text-road')}>
        {icon}
      </span>
      <span className={cn('text-[11px] font-medium', danger && 'text-road-danger')}>{label}</span>
    </button>
  )
}

function ActionBar({ children, badge }: { children: ReactNode; badge?: string }) {
  return (
    <div className="relative flex w-fit items-center gap-0.5 rounded-lg border bg-card p-1.5 shadow-sm">
      {badge && (
        <Badge variant="destructive" className="absolute -top-2.5 right-8 rounded-full">
          {badge}
        </Badge>
      )}
      {children}
    </div>
  )
}

export function Toolbox() {
  return (
    <div className="flex flex-col gap-7">
      <SectionHeader
        title="Værktøjer & kontekstuel handlingsbar"
        description="Værktøjsvalg styrer hvad musen gør. Handlingsbaren nederst dukker først op, når noget er valgt — ingen handlinger vises før de er relevante."
      />

      <div className="flex flex-col gap-9 sm:flex-row">
        <div className="flex flex-col items-center gap-2.5">
          <div className="flex w-fit flex-col gap-1.5 rounded-lg border bg-card p-1.5 shadow-sm">
            <RailIcon active>
              <MousePointer2 className="size-[18px]" />
            </RailIcon>
            <RailIcon>
              <SquareDashedMousePointer className="size-[18px]" />
            </RailIcon>
            <RailIcon>
              <MessageSquare className="size-[18px]" />
            </RailIcon>
            <RailIcon active>
              <PenLine className="size-[18px]" />
            </RailIcon>
            <RailIcon>
              <Eraser className="size-[18px]" />
            </RailIcon>
            <RailIcon>
              <Layers className="size-[18px]" />
            </RailIcon>
          </div>
          <p className="w-32 text-center text-[11.5px] text-muted-foreground">
            Primær værktøjslinje — Vælg, Marquee, Kommentar, <b className="text-foreground">Tegn (aktiv)</b>,
            Viskelæder, Lag
          </p>
        </div>

        <div className="flex flex-1 flex-col gap-7">
          <div className="flex flex-col gap-2">
            <div className="text-[12.5px] font-semibold">1 segment valgt</div>
            <ActionBar>
              <ActionButton icon={<PenLine className="size-4" />} label="Rediger" active />
              <ActionButton icon={<Scissors className="size-4" />} label="Split" />
              <ActionButton icon={<ArrowLeftRight className="size-4" />} label="Vend retning" />
              <ActionButton icon={<ZoomIn className="size-4" />} label="Zoom til" />
              <Separator orientation="vertical" className="mx-1 h-6" />
              <ActionButton icon={<Trash2 className="size-4" />} label="Slet" danger />
            </ActionBar>
          </div>

          <div className="flex flex-col gap-2">
            <div className="text-[12.5px] font-semibold">2+ forbundne segmenter valgt</div>
            <ActionBar badge="3 deviations">
              <ActionButton icon={<PenLine className="size-4" />} label="Rediger" active />
              <ActionButton icon={<Combine className="size-4" />} label="Saml" />
              <ActionButton icon={<Scissors className="size-4" />} label="Split" />
              <Separator orientation="vertical" className="mx-1 h-6" />
              <ActionButton icon={<Trash2 className="size-4" />} label="Slet" danger />
            </ActionBar>
          </div>

          <div className="flex flex-col gap-2">
            <div className="text-[12.5px] font-semibold">Sketching-tilstand — sub-værktøjer</div>
            <ActionBar>
              <ActionButton icon={<PenLine className="size-4" />} label="Linje" active />
              <ActionButton icon={<Circle className="size-4" />} label="Punkt" />
              <ActionButton icon={<Circle className="size-4" />} label="Rundkørsel" />
              <Separator orientation="vertical" className="mx-1 h-6" />
              <ActionButton icon={<X className="size-4" />} label="Luk" />
            </ActionBar>
          </div>
        </div>
      </div>
    </div>
  )
}
