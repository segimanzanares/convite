import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';

interface DemoLink {
  label: string;
  url: string;
}

/** Sent by InvitationController to a template's demo when other demos share its kind (see DemoShowcaseService::navigation). */
interface DemoNavigationProps {
  position: number;
  total: number;
  previous: DemoLink;
  next: DemoLink;
}

const navigationOf = (props: Record<string, unknown>) =>
  (props.demoNavigation as DemoNavigationProps | null | undefined) ?? null;

function Arrow({ link, direction }: { link: DemoLink; direction: 'previous' | 'next' }) {
  // A full page load, not an Inertia visit: each template loads its own fonts in the root view
  return (
    <a
      href={link.url}
      aria-label={`${direction === 'previous' ? 'Diseño anterior' : 'Siguiente diseño'}: ${link.label}`}
      title={link.label}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-(--foreground) text-white transition-transform duration-200 hover:scale-105"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-none stroke-current stroke-2">
        <path d={direction === 'previous' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}

/**
 * Leads a demo's visitor to the other demos of the same kind of event, so they can compare the designs without going
 * back to the landing page. Like DemoContactButton, it is rendered next to the Inertia app, so every template shows it
 * without changes. It sits in the bottom-left corner, away from the music player and the WhatsApp button.
 */
export function DemoNavigation({ initialProps }: { initialProps: Record<string, unknown> }) {
  const [navigation, setNavigation] = useState<DemoNavigationProps | null>(() => navigationOf(initialProps));

  useEffect(() => router.on('navigate', (event) => setNavigation(navigationOf(event.detail.page.props))), []);

  if (!navigation) return null;

  return (
    <nav
      aria-label="Otros diseños"
      className="fixed bottom-4 left-4 z-40 print:hidden flex items-center gap-2 rounded-full bg-white/95 p-1.5 font-jost text-(--foreground) shadow-[0_4px_20px_rgba(0,0,0,0.15)] animate-[fadeUp_0.6s_ease-out_1.5s_both]"
    >
      <Arrow link={navigation.previous} direction="previous" />
      <span className="px-1 text-center text-[11px] uppercase leading-tight tracking-[0.15em]">
        Más diseños
        <span className="block text-[10px] tracking-[0.1em] opacity-60">
          {navigation.position} de {navigation.total}
        </span>
      </span>
      <Arrow link={navigation.next} direction="next" />
    </nav>
  );
}
