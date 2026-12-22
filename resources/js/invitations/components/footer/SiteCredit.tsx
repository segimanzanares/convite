import { Link, usePage } from '@inertiajs/react';
import logoHorizontal from '../../assets/images/logo-horizontal.webp';
import { useConviteUrl } from '../../hooks/useConviteUrl';
import type { InvitationPageProps } from '../../types/rsvp';

interface SiteCreditProps {
  /** The "Hecho con cariño ..." line, above the logo (or next to it, when inline). */
  labelClassName?: string;
  /** The link around the logo, or around the whole credit when inline. */
  linkClassName?: string;
  /** The logo's size and opacity, for Convite's logo and the partner's alike. */
  logoClassName?: string;
  /** What only Convite's logo gets, e.g. `brightness-0 invert` to draw it white: a partner's keeps its own colors. */
  conviteLogoClassName?: string;
  /** The partner's name, shown when they have no logo. */
  nameClassName?: string;
  /** Label and logo side by side, inside one link. */
  inline?: boolean;
}

/**
 * The credit every template's footer ends with: "Hecho con cariño en" Convite's logo, or on a partner's invitation
 * (and the demos on their site) "Hecho con cariño por" their logo or name. It links to the landing page of the site
 * that made it (see App\Services\SiteService::creditedPartnerOf), never to Convite's for a partner.
 */
export function SiteCredit({
  labelClassName,
  linkClassName,
  logoClassName,
  conviteLogoClassName,
  nameClassName = 'block text-lg leading-7 font-semibold tracking-wide opacity-80',
  inline = false,
}: SiteCreditProps) {
  const url = useConviteUrl();
  const { credit } = usePage<InvitationPageProps>().props;

  const label = credit ? 'Hecho con cariño por' : 'Hecho con cariño en';
  const brand = !credit ? (
    <img src={logoHorizontal} alt="Convite" className={[logoClassName, conviteLogoClassName].filter(Boolean).join(' ')} />
  ) : credit.logo_url ? (
    <img src={credit.logo_url} alt={credit.name} className={[logoClassName, 'w-auto object-contain'].filter(Boolean).join(' ')} />
  ) : (
    <span className={nameClassName}>{credit.name}</span>
  );

  if (inline) {
    return (
      <Link href={url} className={linkClassName}>
        {label}
        {brand}
      </Link>
    );
  }

  return (
    <>
      <p className={labelClassName}>{label}</p>
      <Link href={url} className={linkClassName}>
        {brand}
      </Link>
    </>
  );
}
