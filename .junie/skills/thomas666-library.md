# Thomas666 Frontend Library Skill

Tento skill definuje pravidla pro používání custom komponentové knihovny `@thomas666/frontend-lib`. Tato knihovna je preferovaným zdrojem pro všechny UI komponenty v projektu.

## Základní principy
- **Priorita:** Vždy hledej komponentu v `@thomas666/frontend-lib` předtím, než začneš psát vlastní HTML/CSS nebo používat jiné knihovny.
- **Bez závislostí:** Knihovna je "vanilla" a vrací přímo `HTMLElement`.
- **Styling:** Styly jsou definovány v `@thomas666/frontend-lib/dist/style.css`. Tento soubor musí být importován v kořenu aplikace.

## Integrace do Reactu
Protože knihovna vrací `HTMLElement`, je nutné ji do Reactu integrovat pomocí `useRef` a `useEffect`.

### Příklad použití (Button)
```tsx
import { useEffect, useRef } from 'react'
import { createButton } from '@thomas666/frontend-lib'

export function ThomasButton({ label, onClick, variant = 'primary' }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return
    
    // Vyčistíme kontejner
    containerRef.current.innerHTML = ''
    
    // Vytvoříme komponentu z knihovny
    const btn = createButton({
      label,
      onClick,
      variant: variant as any
    })
    
    containerRef.current.appendChild(btn)
  }, [label, onClick, variant])

  return <div ref={containerRef} className="inline-block" />
}
```

## Dostupné komponenty
Knihovna exportuje následující funkce pro vytvoření komponent:
- `createButton(options: ButtonOptions)`
- `createCard(options: CardOptions)`
- `createAlert(options: AlertOptions)`
- `createBadge(options: BadgeOptions)`
- `createTable(options: TableOptions)`
- `createInput(options: InputOptions)`
- ... a další (viz `node_modules/@thomas666/frontend-lib/dist/index.d.ts`)

## Designový jazyk
- Knihovna používá moderní, čistý design.
- Většina komponent podporuje varianty jako `primary`, `secondary`, `outline`, `ghost`.
- Podporuje standardní stavy: `disabled`, `loading`.
