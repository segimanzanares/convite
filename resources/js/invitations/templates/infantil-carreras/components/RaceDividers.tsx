/*
 * Little scenes that sit between the sections of the race party: two checkered flags that cross when they come into
 * view, a traffic light counting down to green, cones and tires along the track and a finish line a car keeps
 * crossing. They move on their own (motion.css).
 */
import type { ReactNode } from 'react';
import { useArt } from '../../../components/floral/art';
import { CheckeredFlag, Cone, RaceCar, TireStack, TrafficLight } from './Illustrations';

function Divider({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`pointer-events-none flex justify-center px-6 ${className}`} aria-hidden="true">
      <div className="relative">{children}</div>
    </div>
  );
}

/** Two checkered flags that swing in and cross when they scroll into view, then keep waving. */
export function FlagsDivider({ className }: { className?: string }) {
  const { ref, artClass } = useArt<HTMLDivElement>({});

  return (
    <Divider className={className}>
      <div ref={ref} className={`${artClass} relative h-20 w-36 sm:h-24 sm:w-44`}>
        <div className="carreras-cross-left absolute bottom-0 left-[14%] w-[52%]">
          <CheckeredFlag className="w-full" flip />
        </div>
        <div className="carreras-cross-right absolute right-[14%] bottom-0 w-[52%]">
          <CheckeredFlag className="w-full" />
        </div>
      </div>
    </Divider>
  );
}

/** A traffic light whose lamps turn on in turn, from red to green. */
export function TrafficLightDivider({ className }: { className?: string }) {
  return (
    <Divider className={className}>
      <TrafficLight className="w-36 sm:w-40" />
    </Divider>
  );
}

/** A row of bobbing cones beside a stack of tires. */
export function ConesDivider({ className }: { className?: string }) {
  return (
    <Divider className={className}>
      <div className="flex items-end gap-3 sm:gap-4">
        <Cone className="carreras-bob w-8 sm:w-10" />
        <TireStack className="w-14 sm:w-16" />
        <Cone className="carreras-bob w-10 sm:w-12" style={{ animationDelay: '-0.6s' }} />
        <TireStack className="w-12 sm:w-14" />
        <Cone className="carreras-bob w-8 sm:w-10" style={{ animationDelay: '-1.2s' }} />
      </div>
    </Divider>
  );
}

/** A finish line between two flags, which a little race car keeps crossing. */
export function FinishDivider({ className }: { className?: string }) {
  return (
    <Divider className={className}>
      <div className="relative w-[min(340px,82vw)]">
        <div className="relative h-20 overflow-hidden sm:h-24">
          <RaceCar className="carreras-drive absolute bottom-3 w-24 sm:w-28" />
        </div>
        <div className="carreras-finish h-5 rounded-sm" />
        <CheckeredFlag className="absolute -top-6 -left-3 w-14 sm:-left-14 sm:w-20" flip />
        <CheckeredFlag className="absolute -top-6 -right-3 w-14 sm:-right-14 sm:w-20" />
      </div>
    </Divider>
  );
}
