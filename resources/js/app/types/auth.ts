import type { Partner } from './partner';

export type UserRole = 'admin' | 'client' | 'partner';

export type User = {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    role: UserRole;
    /** The account a user who is not an admin belongs to (see App\\Models\\User::authenticatable). */
    authenticatable_type: 'client' | 'partner' | null;
    authenticatable_id: number | null;
    /** Whether a client user gets the daily summary of their invitations' RSVPs. */
    receives_rsvp_digest: boolean;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
    /** The partner a partner user belongs to; null for other users. */
    partner: Pick<Partner, 'id' | 'name' | 'commission_type'> | null;
};

export type Passkey = {
    id: number;
    name: string;
    authenticator: string | null;
    created_at_diff: string;
    last_used_at_diff: string | null;
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};
