/*
 * Little scenes that sit between the sections of the polka-dot party: a bow on a string of dots that pop in when it
 * comes into view, a bunch of balloons swaying on their strings, a cupcake whose candle sends hearts up and a gift
 * whose lid hops to let hearts out. They move on their own (motion.css).
 */
import type { ReactNode } from 'react';
import { useArt } from '../../../components/floral/art';
import { Balloon, Bow, Cupcake, GiftBox, Heart } from './Illustrations';

function Divider({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`pointer-events-none flex justify-center px-6 ${className}`} aria-hidden="true">
      <div className="relative">{children}</div>
    </div>
  );
}

/** A bow between two strings of dots, which pop in one after another when it scrolls into view. */
export function BowDivider({ className }: { className?: string }) {
  const { ref, artClass } = useArt<HTMLDivElement>({});
  const dots = (side: 'left' | 'right') =>
    Array.from({ length: 5 }, (_, index) => (
      <span
        key={index}
        className="lunares-dot-in block size-2.5 rounded-full bg-(--primary) odd:bg-(--primary-light) sm:size-3"
        style={{ animationDelay: `${0.15 + (side === 'left' ? 4 - index : index) * 0.12}s` }}
      />
    ));

  return (
    <Divider className={className}>
      <div ref={ref} className={`${artClass} flex items-center gap-3 sm:gap-4`}>
        <div className="flex items-center gap-2.5 sm:gap-3">{dots('left')}</div>
        <Bow className="lunares-bow-pop w-24 sm:w-28" />
        <div className="flex items-center gap-2.5 sm:gap-3">{dots('right')}</div>
      </div>
    </Divider>
  );
}

/** Three balloons tied together, swaying on their strings. */
export function BalloonsDivider({ className }: { className?: string }) {
  return (
    <Divider className={className}>
      <div className="flex items-end">
        <Balloon className="lunares-sway -mr-5 w-14 rotate-[-14deg] sm:w-16" color="#231a1d" style={{ animationDelay: '-1.2s' }} />
        <Balloon className="lunares-sway relative z-10 -mb-2 w-16 sm:w-20" />
        <Balloon className="lunares-sway -ml-5 w-14 rotate-[14deg] sm:w-16" color="#ffc2cf" dotted={false} style={{ animationDelay: '-2.4s' }} />
      </div>
    </Divider>
  );
}

/** Hearts rising and fading, staggered, from a point at the bottom of their box. */
function RisingHearts({ className = '' }: { className?: string }) {
  const hearts = [
    { x: '-18px', delay: '0s', color: 'var(--primary)' },
    { x: '14px', delay: '-1s', color: '#ffc2cf' },
    { x: '-2px', delay: '-2s', color: 'var(--primary-light)' },
  ];

  return (
    <div className={`absolute left-1/2 ${className}`}>
      {hearts.map((heart, index) => (
        <Heart
          key={index}
          className="lunares-rise absolute bottom-0 w-4 sm:w-5"
          color={heart.color}
          style={{ left: heart.x, animationDelay: heart.delay }}
        />
      ))}
    </div>
  );
}

/** A cupcake with a flickering candle that sends little hearts up. */
export function CupcakeDivider({ className }: { className?: string }) {
  return (
    <Divider className={className}>
      <RisingHearts className="top-6" />
      <Cupcake className="w-24 sm:w-28" />
      <span className="lunares-pop absolute top-12 -left-12 size-3 rounded-full bg-(--primary)" />
      <span className="lunares-pop absolute top-24 -right-12 size-2.5 rounded-full bg-[#231a1d] [animation-delay:-1.3s]" />
    </Divider>
  );
}

/** A polka-dot gift whose lid hops to let a few hearts out. */
export function GiftDivider({ className }: { className?: string }) {
  return (
    <Divider className={className}>
      <RisingHearts className="top-8" />
      <GiftBox className="w-28 sm:w-32" />
      <span className="lunares-pop absolute top-16 -left-12 size-3 rounded-full bg-[#ffc2cf]" />
      <span className="lunares-pop absolute top-8 -right-10 size-2.5 rounded-full bg-(--primary) [animation-delay:-0.9s]" />
    </Divider>
  );
}
