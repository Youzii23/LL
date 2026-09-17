import { RoadLine } from '@/components/road-line'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { SectionHeader } from '@/components/section-header'

const layers = [
  {
    n: 1,
    title: 'Base-lag',
    color: 'var(--color-road)',
    body: 'Vejklassens farve og linjetype. Tegnes altid — ændres aldrig af interaktion.',
    render: () => <RoadLine state="default" />,
  },
  {
    n: 2,
    title: 'Interaktionslag',
    color: 'var(--color-road-hover)',
    body: 'Hover/selected/editing. Semi-transparent overlay eller outline oven på base-linjen.',
    render: () => <RoadLine state="hover" />,
  },
  {
    n: 3,
    title: 'Redigeringschrome',
    color: 'var(--color-road-selected)',
    body: 'Vertex-håndtag, retningspile, stationering. Selvstændige objekter oven på lag 1+2.',
    render: () => <RoadLine state="editing" showStationLabel baseColor="#D4D4D1" />,
  },
  {
    n: 4,
    title: 'Validerings-badge',
    color: 'var(--color-road-deviation)',
    body: 'Overlap/Gap/Length. Punktmarkør uafhængig af linjens øvrige tilstand.',
    render: () => <RoadLine state="default" baseColor="#D4D4D1" deviation={{ at: 0.5 }} />,
  },
]

export function LayeredRendering() {
  return (
    <div className="flex flex-col gap-7">
      <SectionHeader
        title="Lagdelt rendering — grundprincippet"
        description={
          <>
            Én regel styrer alt herunder: en tilstand tegnes som et{' '}
            <b className="text-foreground">lag oven på</b> basissymbologien — aldrig som en
            erstatning af den. Vejens klassefarve skal altid kunne ses.
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {layers.map((layer) => (
          <Card key={layer.n}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <span
                  className="flex size-[22px] items-center justify-center rounded-md text-xs font-bold text-white"
                  style={{ background: layer.color }}
                >
                  {layer.n}
                </span>
                {layer.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2.5">
              {layer.render()}
              <p className="text-xs leading-relaxed text-muted-foreground">{layer.body}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex items-center gap-3 text-xs font-semibold text-muted-foreground">
        <Separator className="flex-1" />
        <span>ALLE LAG SAMTIDIG →</span>
        <Separator className="flex-1" />
      </div>

      <Card>
        <CardContent className="flex items-center gap-7">
          <div className="flex-1">
            <div className="mb-2.5 text-sm font-semibold">
              Resultat: vej under redigering, med en deviation
            </div>
            <RoadLine state="editing" height={70} showStationLabel deviation={{ at: 0.55 }} />
          </div>
          <Separator orientation="vertical" className="self-stretch" />
          <div className="flex w-64 flex-col gap-1.5 text-xs leading-relaxed text-muted-foreground">
            <LegendRow color="var(--color-road)" label="Vejens klassefarve — stadig synlig" />
            <LegendRow color="var(--color-road-selected)" label="Editing-halo (interaktionslag)" faded />
            <LegendRow color="#2563EB" label="Vertex + stationering (chrome)" />
            <LegendRow color="var(--color-road-deviation)" label="Overlap-deviation (badge)" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function LegendRow({ color, label, faded }: { color: string; label: string; faded?: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      <span
        className="inline-block size-2 rounded-sm"
        style={{ background: color, opacity: faded ? 0.5 : 1 }}
      />
      {label}
    </div>
  )
}
