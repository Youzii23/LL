import type { ReactNode } from 'react'

export function SectionHeader({
  title,
  description,
}: {
  title: string
  description: ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="text-xs font-semibold tracking-wider text-road uppercase">
        RoSy · Drawing Experience
      </div>
      <h1 className="text-2xl font-bold tracking-tight text-balance sm:text-[28px]">{title}</h1>
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p>
    </div>
  )
}
