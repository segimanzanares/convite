import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import type { InvitationGuest } from '../../types/rsvp';

const tablesOf = (props: Record<string, unknown>) => (props.guest as InvitationGuest | null | undefined)?.tables ?? null;

/** "4", "4 y 5", or the label itself when it is not a number ("Novios"). */
function tablesLabel(tables: string[]) {
  return tables.length === 1 ? tables[0] : `${tables.slice(0, -1).join(', ')} y ${tables[tables.length - 1]}`;
}

/**
 * Tells the guest of a personalized link their table on the seating chart, which the server only sends close to the
 * event (see SeatingService::guestTables). Like ShowcaseBar, it is rendered next to the Inertia app, so every template
 * shows it without changes; it sits bottom left, away from the music player, and under the cookie banner while that is open.
 */
export function GuestTableNotice({ initialProps }: { initialProps: Record<string, unknown> }) {
  const [tables, setTables] = useState<string[] | null>(() => tablesOf(initialProps));
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => router.on('navigate', (event) => setTables(tablesOf(event.detail.page.props))), []);

  if (!tables || tables.length === 0 || isDismissed) return null;

  return (
    <aside
      aria-label="Tu mesa"
      className="fixed bottom-4 left-4 z-40 print:hidden flex items-center gap-3 rounded-full bg-white/95 py-2 pl-5 pr-2 font-jost text-(--foreground) shadow-[0_4px_20px_rgba(0,0,0,0.15)] animate-[fadeUp_0.6s_ease-out_1.5s_both]"
    >
      <p className="flex items-baseline gap-2">
        <span className="text-[11px] uppercase tracking-[0.2em] opacity-70">{tables.length === 1 ? 'Tu mesa' : 'Tus mesas'}</span>
        <span className="text-lg font-medium text-(--primary-deep)">{tablesLabel(tables)}</span>
      </p>
      <button
        type="button"
        onClick={() => setIsDismissed(true)}
        aria-label="Cerrar"
        className="flex size-7 items-center justify-center rounded-full text-base leading-none opacity-50 hover:opacity-100"
      >
        ×
      </button>
    </aside>
  );
}
