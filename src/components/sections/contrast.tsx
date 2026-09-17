import { ArrowRight, Check, X } from 'lucide-react'
import type { ReactNode } from 'react'

import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { SectionHeader } from '@/components/section-header'

function ComparisonCard({
  ok,
  description,
  note,
  noteColor,
  children,
}: {
  ok: boolean
  description: string
  note: string
  noteColor: string
  children: ReactNode
}) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-2.5">
        <Badge
          variant="outline"
          className="w-fit gap-1 border-transparent font-bold"
          style={{
            background: ok ? 'oklch(0.94 0.06 155)' : 'oklch(0.94 0.06 25)',
            color: ok ? 'oklch(0.4 0.1 155)' : 'oklch(0.45 0.15 25)',
          }}
        >
          {ok ? <Check className="size-3" /> : <X className="size-3" />}
          {ok ? 'Med separator-kant' : 'Uden separator-kant'}
        </Badge>
        <p className="text-[12.5px] text-muted-foreground">{description}</p>
        <svg viewBox="0 0 560 60" className="h-[52px] w-full">
          {children}
          <text x={330} y={20} fontSize="10.5" fill={noteColor}>
            {note}
          </text>
        </svg>
      </CardContent>
    </Card>
  )
}

export function Contrast() {
  return (
    <div className="flex flex-col gap-7">
      <SectionHeader
        title="Vilkårlige base-farver — casing-teknikken"
        description="Base-laget kan have enhver klassefarve. Uden en separator-kant kan et interaktionslag i samme farvefamilie som base-linjen blive usynligt. Løsning: en tynd hvid kant mellem base og overlay (samme princip som OSM/kort-cartografiens “casing”)."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ComparisonCard
          ok={false}
          description="Vejklasse med orange base-farve + orange hover — overlayet forsvinder ind i base-linjen."
          note="svær at se hvor hover starter/slutter"
          noteColor="oklch(0.45 0.15 25)"
        >
          <line x1={20} y1={30} x2={540} y2={30} stroke="#F97316" strokeWidth={4} strokeLinecap="round" />
          <line x1={20} y1={30} x2={300} y2={30} stroke="#FB923C" strokeOpacity={0.7} strokeWidth={9} strokeLinecap="round" />
        </ComparisonCard>

        <ComparisonCard
          ok
          description="Samme farver — men en hvid kant mellem base og overlay gør grænsen tydelig."
          note="hover-grænsen er entydig"
          noteColor="oklch(0.4 0.1 155)"
        >
          <line x1={20} y1={30} x2={540} y2={30} stroke="#F97316" strokeWidth={4} strokeLinecap="round" />
          <line x1={20} y1={30} x2={300} y2={30} stroke="white" strokeWidth={7} strokeLinecap="round" />
          <line x1={20} y1={30} x2={300} y2={30} stroke="#FB923C" strokeOpacity={0.75} strokeWidth={11} strokeLinecap="round" />
        </ComparisonCard>

        <ComparisonCard
          ok={false}
          description="Lilla vejklasse, selected-tilstand — princippet skal holde for enhver farve, ikke kun for kontrastrige par."
          note="lilla vejklasse + lilla selected-halo"
          noteColor="oklch(0.45 0.15 25)"
        >
          <line x1={20} y1={30} x2={540} y2={30} stroke="#9333EA" strokeWidth={4} strokeLinecap="round" />
          <line x1={20} y1={30} x2={300} y2={30} stroke="#9133EA" strokeOpacity={0.3} strokeWidth={13} strokeLinecap="round" />
        </ComparisonCard>

        <ComparisonCard
          ok
          description="Hvid kant løser kollisionen — selected-halo er synlig uanset base-farve."
          note="separator virker på tværs af paletten"
          noteColor="oklch(0.4 0.1 155)"
        >
          <line x1={20} y1={30} x2={540} y2={30} stroke="#9333EA" strokeWidth={4} strokeLinecap="round" />
          <line x1={20} y1={30} x2={300} y2={30} stroke="white" strokeWidth={8} strokeLinecap="round" />
          <line x1={20} y1={30} x2={300} y2={30} stroke="#9133EA" strokeOpacity={0.35} strokeWidth={13} strokeLinecap="round" />
        </ComparisonCard>
      </div>

      <Card>
        <CardContent className="flex items-center gap-4">
          <ArrowRight className="size-5 shrink-0 text-muted-foreground" />
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            <b className="text-foreground">Regel:</b> base-farve = data-drevet token (vejklasse → farve).
            Interaktionslag = altid base-farve + hvid separator-kant (1–2px) + overlay-farve. Tjekkes ved
            enhver ny vejklassefarve i designsystemet.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
