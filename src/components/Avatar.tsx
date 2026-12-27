import { initials, type Founder } from '../data/founders';

const SIZES = { xs: 24, sm: 32, md: 42, lg: 56, xl: 96 } as const;

export type AvatarSize = keyof typeof SIZES;

interface AvatarProps {
  founder: Pick<Founder, 'name' | 'avatarBg' | 'avatarFg'> & { avatarUrl?: string | null };
  size?: AvatarSize;
  className?: string;
}

export function Avatar({ founder, size = 'md', className }: AvatarProps) {
  const px = SIZES[size];
  return (
    <span
      className={['avatar', `avatar--${size}`, className].filter(Boolean).join(' ')}
      style={{
        backgroundColor: founder.avatarBg,
        color: founder.avatarFg,
        width: px,
        height: px,
        fontSize: Math.max(10, Math.round(px * 0.36)),
      }}
      aria-hidden="true"
    >
      {founder.avatarUrl ? (
        <img src={founder.avatarUrl} alt="" loading="lazy" referrerPolicy="no-referrer" />
      ) : (
        initials(founder.name)
      )}
    </span>
  );
}
