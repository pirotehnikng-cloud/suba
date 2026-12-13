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
      <rect width="512" height="512" rx="116" fill="#102A21" />
      <g fill="none" strokeWidth="34" strokeLinecap="round">
        <path d="M 338.4 150.2 A 102 102 0 1 0 258 315" stroke="#DE6E46" />
        <path d="M 177.6 363.8 A 102 102 0 1 0 258 199" stroke="#F5EFE8" />
      </g>
    </svg>
  );
}
