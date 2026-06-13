import { useEffect, useRef } from 'react'
import { createButton } from '@thomas666/frontend-lib'
import type { ButtonOptions } from '@thomas666/frontend-lib'

interface ThomasButtonProps extends ButtonOptions {
  // Přidáme další props pokud jsou potřeba
}

export function ThomasButton(props: ThomasButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return
    
    // Vyčistíme kontejner
    containerRef.current.innerHTML = ''
    
    // Vytvoříme komponentu z knihovny
    const btn = createButton(props)
    
    containerRef.current.appendChild(btn)
  }, [props])

  return <div ref={containerRef} className="inline-block" />
}
