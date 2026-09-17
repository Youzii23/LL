# RoSy Drawing Experience — Tilstandssystem

En interaktiv gennemgang af tilstandssystemet, værktøjerne og workflows for
centerlinje-tegning i RoSy, bygget med [shadcn/ui](https://ui.shadcn.com/).

Fem sektioner, navigerbare fra sidebaren:

1. **Lagdelt rendering** — grundprincippet om at tilstande tegnes som lag oven på basissymbologien.
2. **Tilstande for centerlinjer** — de otte tilstande fra Default til Done.
3. **Værktøjer & handlingsbar** — værktøjslinjen og den kontekstuelle handlingsbar.
4. **Split, Saml & Forbind** — før/efter for de tre geometri-workflows.
5. **Vilkårlige base-farver** — casing-teknikken, der holder interaktionslag synlige uanset vejklassefarve.

## Udvikling

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Stack

- [Vite](https://vite.dev/) + React + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/) (Card, Tabs, Badge, Separator, Button, Tooltip)
- [lucide-react](https://lucide.dev/) ikoner
