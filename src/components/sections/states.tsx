import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { RoadLine } from '@/components/road-line'
import { SectionHeader } from '@/components/section-header'

const states = [
  {
    n: 1,
    title: 'Default',
    body: 'Vejens klassefarve og linjetype vises fuldt, uændret.',
    render: () => <RoadLine state="default" />,
  },
  {
    n: 2,
    title: 'Hover',
    body: 'Hover-farven ved 70% opacitet oven på base-linjen, kun den sektion musen er over.',
    render: () => <RoadLine state="hover" overlayRange={[0, 1]} />,
  },
  {
    n: 3,
    title: 'Selected',
    body: 'Lilla halo uden om linjen. Base-farven forbliver fuldt synlig under.',
    render: () => <RoadLine state="selected" />,
  },
  {
    n: 4,
    title: 'Multi-selected',
    body: 'Samme halo på alle valgte segmenter. Samlet handlingsbar (fx Saml) vises.',
    badge: '+2',
    render: () => (
      <div className="flex flex-col gap-1.5">
        <RoadLine state="selected" height={26} />
        <RoadLine state="selected" height={26} overlayRange={[0, 0.65]} />
      </div>
    ),
  },
  {
    n: 5,
    title: 'Editing',
    body: 'Vertex-håndtag + stationering vises. Geometrien kan flyttes.',
    render: () => <RoadLine state="editing" showStationLabel />,
  },
  {
    n: 6,
    title: 'Deviation',
    body: 'Farvet badge (overlap/gap/length) på det præcise punkt — uanset øvrig tilstand.',
    render: () => <RoadLine state="default" deviation={{ at: 0.5 }} />,
  },
  {
    n: 7,
    title: 'Done before save',
    body: 'Ændring er lavet, men ikke gemt. Amber stiplet linje.',
    render: () => <RoadLine state="done-before-save" showStationLabel />,
  },
  {
    n: 8,
    title: 'Done',
    body: 'Gemt og valideret. Diskuteres: bør dette være sort, eller et overlay ovenpå klassefarven?',
    render: () => <RoadLine state="done" />,
  },
] as const

export function States() {
  return (
    <div className="flex flex-col gap-7">
      <SectionHeader
        title="Tilstande for centerlinjer"
        description="Bygger på jeres eksisterende LineTypes/Deviation-legend. For andre vejklasser (Path m.fl.) erstattes kun base-farven — resten af systemet er identisk."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {states.map((s) => (
          <Card key={s.n} className="relative">
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-[13.5px]">
                <span>
                  {s.n} · {s.title}
                </span>
                {'badge' in s && s.badge && (
                  <Badge className="bg-road-selected text-white">{s.badge}</Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {s.render()}
              <p className="text-xs leading-relaxed text-muted-foreground">{s.body}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
