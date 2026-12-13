interface SubaLogoProps {
  className?: string;
}

export function SubaLogo({ className = 'h-9 w-9' }: SubaLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      className={className}
      role="img"
      aria-label="Suba"
    >
      <rect width="512" height="512" rx="116" fill="#0F2A22" />
      <g fill="none" strokeWidth="36" strokeLinecap="round">
        <path d="M 302 152 A 92 92 0 1 0 256 266" stroke="#E06D44" />
        <path d="M 210 360 A 92 92 0 1 0 256 246" stroke="#F5EDE4" />
      </g>
    </svg>
  );
}
