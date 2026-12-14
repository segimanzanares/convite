import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { showsDemoContactButton } from '../../lib/demoContact';

// Tipos permitidos para la posición del reproductor
export type MusicPlayerPosition =
    | 'bottom-right'
    | 'bottom-left'
    | 'bottom-center'
    | 'top-right'
    | 'top-left'
    | 'top-center';

interface MusicPlayerProps {
    src?: string;
    /** Tiempo en milisegundos para ocultar el reproductor tras inactividad (por defecto 3000ms) */
    hideTimeout?: number;
    /** Posición en la pantalla (por defecto 'bottom-right') */
    position?: MusicPlayerPosition;
}

export interface MusicPlayerHandle {
    play: () => void;
}

// Mapeo de posiciones a clases de Tailwind
const POSITION_CLASSES: Record<MusicPlayerPosition, string> = {
    'bottom-right': 'bottom-5 right-5',
    'bottom-left': 'bottom-5 left-5',
    'bottom-center': 'bottom-5 left-1/2 -translate-x-1/2',
    'top-right': 'top-5 right-5',
    'top-left': 'top-5 left-5',
    'top-center': 'top-5 left-1/2 -translate-x-1/2',
};

/** On a demo, whatever the template's position: under the floating WhatsApp button (bottom-20 right-4, 56 px wide), centred on its icon. */
const UNDER_DEMO_CONTACT_CLASS = 'bottom-5 right-7';

export const MusicPlayer = forwardRef<MusicPlayerHandle, MusicPlayerProps>(({
    src,
    hideTimeout = 3000,
    position = 'bottom-right',
}, ref) => {
    const isUnderDemoContact = showsDemoContactButton(usePage().props);
    const audioRef = useRef<HTMLAudioElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isVisible, setIsVisible] = useState(false);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const play = () => {
        audioRef.current?.play()
            .then(() => setIsPlaying(true))
            .catch(() => setIsPlaying(false));
    };

    useImperativeHandle(ref, () => ({ play }));

    const togglePlayback = () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (audio.paused) {
            play();
        } else {
            audio.pause();
        }
    };

    // Control de visibilidad según la interacción del usuario
    useEffect(() => {
        const handleInteraction = () => {
            setIsVisible(true);

            // Limpiamos el temporizador previo si existe
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }

            // Ocultamos el reproductor tras el tiempo configurado sin interacción
            timeoutRef.current = setTimeout(() => {
                setIsVisible(false);
            }, hideTimeout);
        };

        const events = ['scroll', 'click', 'mousemove', 'keydown', 'touchstart'];
        events.forEach((event) => window.addEventListener(event, handleInteraction, { passive: true }));

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
            events.forEach((event) => window.removeEventListener(event, handleInteraction));
        };
    }, [hideTimeout]);

    // Escuchadores de eventos nativos de audio
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const handlePlay = () => setIsPlaying(true);
        const handlePause = () => setIsPlaying(false);

        audio.addEventListener('play', handlePlay);
        audio.addEventListener('pause', handlePause);

        return () => {
            audio.removeEventListener('play', handlePlay);
            audio.removeEventListener('pause', handlePause);
        };
    }, []);

    if (!src) return null;

    const positionClass = isUnderDemoContact
        ? UNDER_DEMO_CONTACT_CLASS
        : POSITION_CLASSES[position] || POSITION_CLASSES['bottom-right'];

    return (
        <div
            className={`fixed ${positionClass} z-[1000] transition-opacity duration-500 ${
                isVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
        >
            <audio ref={audioRef} loop src={src} />
            <button
                type="button"
                className="flex items-center justify-center w-8 h-8 rounded-full border-none cursor-pointer text-(--primary) bg-transparent shadow-[0_0_10px_var(--primary)]"
                onClick={togglePlayback}
                aria-label={isPlaying ? 'Pausar música' : 'Reproducir música'}
                aria-pressed={isPlaying}
            >
                {isPlaying ? (
                    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                        <rect x="6" y="5" width="4" height="14" fill="currentColor" />
                        <rect x="14" y="5" width="4" height="14" fill="currentColor" />
                    </svg>
                ) : (
                    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                        <polygon points="7,5 19,12 7,19" fill="currentColor" />
                    </svg>
                )}
            </button>
        </div>
    );
});

MusicPlayer.displayName = 'MusicPlayer';