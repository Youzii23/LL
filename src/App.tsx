import { Layers, Route, Sparkles, SquareStack, Wrench } from 'lucide-react'
import { useState } from 'react'

import { Contrast } from '@/components/sections/contrast'
import { LayeredRendering } from '@/components/sections/layered-rendering'
import { States } from '@/components/sections/states'
import { Toolbox } from '@/components/sections/toolbox'
import { Workflows } from '@/components/sections/workflows'
import { cn } from '@/lib/utils'

const sections = [
  { id: 'main', n: '01', label: 'Lagdelt rendering', icon: SquareStack, Component: LayeredRendering },
  { id: 'states', n: '02', label: 'Tilstande for centerlinjer', icon: Layers, Component: States },
  { id: 'toolbox', n: '03', label: 'Værktøjer & handlingsbar', icon: Wrench, Component: Toolbox },
  { id: 'workflows', n: '04', label: 'Split, Saml & Forbind', icon: Route, Component: Workflows },
  { id: 'contrast', n: '05', label: 'Vilkårlige base-farver', icon: Sparkles, Component: Contrast },
] as const

function App() {
  const [activeId, setActiveId] = useState<(typeof sections)[number]['id']>('main')
  const active = sections.find((s) => s.id === activeId) ?? sections[0]
  const Active = active.Component

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-5 py-6 sm:px-8 lg:flex-row lg:gap-10 lg:py-10">
        <aside className="lg:w-64 lg:shrink-0">
          <div className="lg:sticky lg:top-10">
            <h2 className="px-1 text-[15px] font-bold tracking-tight">RoSy Drawing Experience</h2>
            <p className="mb-4 px-1 text-xs text-muted-foreground">Tilstandssystem for centerlinjer</p>
            <nav className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
              {sections.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveId(s.id)}
                  className={cn(
                    'flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground',
                    s.id === activeId && 'bg-road/10 text-road hover:bg-road/10 hover:text-road',
                  )}
                >
                  <s.icon className="size-4 shrink-0" />
                  <span className="whitespace-nowrap">
                    <span className="mr-1.5 tabular-nums opacity-60">{s.n}</span>
                    {s.label}
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <Active />
        </main>
      </div>
    </div>
  )
}

export default App
