import { Head } from '@inertiajs/react';
import DemoNotice from '@/components/demo-notice';
import type { SeatingChart } from '@/types';
import SeatingEditor from './components/seating-editor';

type Props = {
    title: string;
    seating: SeatingChart;
};

/**
 * A demo's seating chart (`/i/{slug}/demo/mesas`), linked from a demo showing a plan that includes it: the panel's
 * editor with sample tables and guests, outside the panel. Its changes only stay on the screen.
 */
export default function SeatingDemo({ title, seating }: Props) {
    return (
        <>
            <Head title={`Croquis de mesas (demo) · ${title}`} />
            <div className="bg-background text-foreground">
                <SeatingEditor
                    seating={seating}
                    title={title}
                    saveUrl={null}
                    className="mx-auto max-w-[1600px] lg:h-svh"
                >
                    <DemoNotice>
                        Así acomodan sus invitados en el panel: arrastren las mesas,
                        sienten a cada familia en una o usen «Acomodar
                        automáticamente» para los que faltan. Es una lista de
                        ejemplo y nada de lo que hagan aquí se guarda.
                    </DemoNotice>
                </SeatingEditor>
            </div>
        </>
    );
}
