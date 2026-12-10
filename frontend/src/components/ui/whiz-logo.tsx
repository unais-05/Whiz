import { cn } from '@/lib/utils';

type WhizLogoProps = {
  className?: string;
};

export function WhizLogo({ className }: WhizLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Whiz logo"
      className={cn('size-7 shrink-0', className)}
    >
      <rect width="64" height="64" rx="16" fill="#FF4D00" />
      <path
        d="M15 22L22.5 43L32 27L41.5 43L49 22"
        stroke="#F4F2EC"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="17" r="3" fill="#141413" />
    </svg>
  );
}
