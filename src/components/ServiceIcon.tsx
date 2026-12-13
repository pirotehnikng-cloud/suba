import type { ReactNode } from 'react';

interface ServiceIconProps {
  name: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
}

interface BrandMatch {
  match: string[];
  color?: string;
  render: (className: string) => ReactNode;
}

const BRAND_MARKS: BrandMatch[] = [
  {
    match: ['netflix'],
    color: '#E50914',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="currentColor" aria-hidden="true">
        <path d="M6.5 3h3.2l4.8 11.7V3H17.5v18h-3.1L9.5 9.1V21H6.5V3z" />
      </svg>
    ),
  },
  {
    match: ['spotify'],
    color: '#1DB954',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden="true">
        <path d="M5.5 8.8c4.4-1.3 9.2-1 13.1.9" />
        <path d="M6.8 12.6c3.6-1 7.5-.7 10.6.9" />
        <path d="M8.1 16.2c2.7-.7 5.7-.5 8 .8" />
      </svg>
    ),
  },
  {
    match: ['youtube', 'ютуб', 'yt'],
    color: '#FF0000',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="currentColor" aria-hidden="true">
        <rect x="2.5" y="5.5" width="19" height="13" rx="4" opacity="0.22" />
        <path d="M10 8.8v6.4l5.4-3.2L10 8.8z" />
      </svg>
    ),
  },
  {
    match: ['telegram', 'телеграм', 'tg'],
    color: '#2AABEE',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="currentColor" aria-hidden="true">
        <path d="M20.4 4.8L3.7 11.2c-.8.3-.8 1.5.1 1.7l4.2 1.3 1.6 5c.2.7 1.1.9 1.6.3l2.3-2.5 4.4 3.2c.6.5 1.5.1 1.7-.6l2.5-13.3c.2-.9-.7-1.8-1.7-1.5zm-3.1 3.7l-7.2 6.5-.3 2.8-1.1-3.4 8.6-5.9z" />
      </svg>
    ),
  },
  {
    match: ['chatgpt', 'openai', 'gpt'],
    color: '#10A37F',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="3" />
        <path d="M12 3.5c2 0 3.7 1.3 4.3 3.1 1.9.3 3.3 2 3.3 3.9 0 1.3-.6 2.5-1.6 3.3.3 1.9-.6 3.9-2.4 4.7-1.2.5-2.5.5-3.6 0-1.1.5-2.4.5-3.6 0-1.8-.8-2.7-2.8-2.4-4.7-1-.8-1.6-2-1.6-3.3 0-1.9 1.4-3.6 3.3-3.9.6-1.8 2.3-3.1 4.3-3.1z" />
      </svg>
    ),
  },
  {
    match: ['claude', 'anthropic'],
    color: '#D97757',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
        <path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3L6.3 17.7" />
      </svg>
    ),
  },
  {
    match: ['gemini'],
    color: '#4F46E5',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="currentColor" aria-hidden="true">
        <path d="M12 2.5c.6 5.2 4.3 8.9 9.5 9.5-5.2.6-8.9 4.3-9.5 9.5-.6-5.2-4.3-8.9-9.5-9.5 5.2-.6 8.9-4.3 9.5-9.5z" />
      </svg>
    ),
  },
  {
    match: ['github', 'copilot'],
    color: '#24292F',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="currentColor" aria-hidden="true">
        <path d="M12 2.8a9.2 9.2 0 0 0-2.9 17.9c.5.1.6-.2.6-.5v-1.7c-2.6.6-3.1-1.1-3.1-1.1-.4-1.1-1-1.4-1-1.4-.9-.6.1-.6.1-.6.9.1 1.4 1 1.4 1 .8 1.4 2.2 1 2.7.8.1-.6.3-1 .6-1.2-2.1-.2-4.2-1-4.2-4.6 0-1 .4-1.9 1-2.5-.1-.2-.4-1.2.1-2.5 0 0 .8-.3 2.5 1a8.6 8.6 0 0 1 4.6 0c1.7-1.2 2.5-1 2.5-1 .5 1.3.2 2.3.1 2.5.6.7 1 1.5 1 2.5 0 3.6-2.2 4.4-4.2 4.6.3.3.6.9.6 1.7v2.5c0 .3.2.6.6.5A9.2 9.2 0 0 0 12 2.8z" />
      </svg>
    ),
  },
  {
    match: ['icloud', 'apple', 'аррle'],
    color: '#228BE6',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="currentColor" aria-hidden="true">
        <path d="M7.5 18h9.6a3.9 3.9 0 0 0 .5-7.8A5.5 5.5 0 0 0 7 9.4 4.3 4.3 0 0 0 7.5 18z" />
      </svg>
    ),
  },
  {
    match: ['notion'],
    color: '#2F3437',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
        <rect x="4" y="4" width="16" height="16" rx="3" />
        <path d="M8.8 16V8.5L15.2 16V8.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    match: ['discord'],
    color: '#5865F2',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="currentColor" aria-hidden="true">
        <path d="M18.9 6.6A14.5 14.5 0 0 0 15.2 5.4l-.2.4a13 13 0 0 1 3 1.4 12.2 12.2 0 0 0-12 0 13 13 0 0 1 3-1.4l-.2-.4a14.5 14.5 0 0 0-3.7 1.2C3 9.7 2.5 12.7 2.8 15.7a14.8 14.8 0 0 0 4.5 2.3l.9-1.5a9.4 9.4 0 0 1-1.5-.7l.3-.3a10.4 10.4 0 0 0 10 0l.3.3a9.4 9.4 0 0 1-1.5.7l.9 1.5a14.8 14.8 0 0 0 4.5-2.3c.4-3.4-.6-6.4-2.3-9.1zM9.2 13.8c-.9 0-1.6-.8-1.6-1.8s.7-1.8 1.6-1.8 1.6.8 1.6 1.8-.7 1.8-1.6 1.8zm5.6 0c-.9 0-1.6-.8-1.6-1.8s.7-1.8 1.6-1.8 1.6.8 1.6 1.8-.7 1.8-1.6 1.8z" />
      </svg>
    ),
  },
  {
    match: ['figma'],
    color: '#1E1E1E',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="currentColor" aria-hidden="true">
        <path d="M9 3h3v6H9a3 3 0 0 1 0-6z" opacity="0.95" />
        <path d="M12 3h3a3 3 0 0 1 0 6h-3V3z" opacity="0.7" />
        <path d="M9 9h3v6H9a3 3 0 0 1 0-6z" opacity="0.85" />
        <circle cx="15" cy="12" r="3" opacity="0.9" />
        <path d="M9 15h3v3a3 3 0 1 1-3-3z" opacity="0.75" />
      </svg>
    ),
  },
  {
    match: ['playstation', 'ps plus', 'psn'],
    color: '#00439C',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="currentColor" aria-hidden="true">
        <path d="M9.6 5v14h2.5v-5.3c1.6.5 3.6.3 4.8-.9a3.8 3.8 0 0 0-1.4-6.3L9.6 5zm2.5 2.7l2.2.7a1.7 1.7 0 0 1 .1 3.2c-.6.3-1.5.3-2.3.1v-4z" />
        <path d="M5 16.5c1.1-.4 2.4-.7 3.6-.7v2.1l-3.6 1.1c-1.4.4-2.1-.1-2-1 .1-.7.9-1.2 2-1.5zm14.3.1l-3.4 1.1c-1 .3-1.9.1-1.9-.7 0-.7.7-1.1 1.6-1.3l3.1-.8c1.1-.3 2.1-.1 2.2.7.1.6-.6 1-1.6 1z" opacity="0.85" />
      </svg>
    ),
  },
  {
    match: ['xbox', 'game pass'],
    color: '#107C10',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="8.2" />
        <path d="M7.5 6.8c2.4 1.3 4.7 3.7 7.8 9.2M16.5 6.8c-2.4 1.3-4.7 3.7-7.8 9.2" />
      </svg>
    ),
  },
  {
    match: ['yandex', 'яндекс', 'плюс'],
    color: '#E06D44',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="currentColor" aria-hidden="true">
        <path d="M13.6 4.2h2.6v15.6h-2.6v-6.4h-1.8l-3.2 6.4H5.8l3.6-7a4.6 4.6 0 0 1-2.5-4.2c0-2.6 2-4.4 5-4.4h1.7zm-1.6 2.2c-1.5 0-2.4.8-2.4 2.2 0 1.4.9 2.3 2.4 2.3h1.6V6.4H12z" />
      </svg>
    ),
  },
  {
    match: ['кинопоиск', 'kinopoisk'],
    color: '#FF5500',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="currentColor" aria-hidden="true">
        <path d="M6 4h3.2v6.6L15.4 4h3.8l-6.6 7.4L19.4 20h-4l-6.2-7.1V20H6V4z" />
      </svg>
    ),
  },
  {
    match: ['ozon', 'озон'],
    color: '#005BFF',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="2.8" aria-hidden="true">
        <circle cx="12" cy="12" r="6.4" />
      </svg>
    ),
  },
  {
    match: ['сбер', 'sber'],
    color: '#21A038',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="8" opacity="0.45" />
        <path d="M8.5 11.8l2.8 2.6 6-4.8" />
      </svg>
    ),
  },
  {
    match: ['google', 'drive', 'one'],
    color: '#4285F4',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M18.2 9.4A7 7 0 1 0 19 12h-6.6" />
      </svg>
    ),
  },
  {
    match: ['vk', 'вк'],
    color: '#0077FF',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="currentColor" aria-hidden="true">
        <path d="M4.2 7.5h2.6c.2 3.4 1.6 5.4 3.2 5.7V7.5h2.4v3.2c1.4-.2 2.8-1.6 3.3-3.2h2.5c-.4 2-1.8 3.6-2.9 4.3 1.1.6 2.7 1.9 3.3 4.7h-2.7c-.5-1.9-1.7-3.2-3.5-3.4v3.4h-.4C7.2 16.5 4.4 13.2 4.2 7.5z" />
      </svg>
    ),
  },
  {
    match: ['twitch', 'твич'],
    color: '#9146FF',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="currentColor" aria-hidden="true">
        <path d="M5 3.5L3.5 6.8V18h4v2.5h2.8L12.8 18h3.4l4.3-4.3V3.5H5zm13.4 9.2l-2.3 2.3h-3.9l-2 2v-2H6.7V5.6h11.7v7.1zM14.6 8h1.8v4.2h-1.8V8zm-4.1 0h1.8v4.2h-1.8V8z" />
      </svg>
    ),
  },
  {
    match: ['dropbox'],
    color: '#0061FF',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="currentColor" aria-hidden="true">
        <path d="M7.6 4.5L3 7.5l4.6 3L12 7.5 7.6 4.5zm8.8 0L12 7.5l4.4 3 4.6-3-4.6-3zM3 13.5l4.6 3 4.4-3-4.4-3L3 13.5zm13.4-3l-4.4 3 4.4 3 4.6-3-4.6-3zM7.6 17.6L12 20.5l4.4-2.9-4.4-2.9-4.4 2.9z" />
      </svg>
    ),
  },
  {
    match: ['vpn', 'mullvad', 'nord', 'proton', 'wireguard'],
    color: '#0F2A22',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3.2l7 2.8v5.8c0 4.2-2.9 7.8-7 9-4.1-1.2-7-4.8-7-9V6l7-2.8z" />
        <path d="M9.4 12.1l1.8 1.8 3.6-3.8" />
      </svg>
    ),
  },
  {
    match: ['мир', 'mir'],
    color: '#4DB45E',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="currentColor" aria-hidden="true">
        <path d="M3 16.5V7.5h3.1l2.2 5.4 2.2-5.4h3.1v9h-2.5v-5l-1.9 4.5H7.4l-1.9-4.5v5H3zm12.2 0v-9h2.6v5.2l2.4-3.4c.5-.8 1.2-1.8 2.4-1.8h.4v9h-2.5v-5.3l-2.6 3.7c-.5.7-1.1 1.6-2.7 1.6z" />
      </svg>
    ),
  },
  {
    match: ['adobe', 'photoshop', 'creative cloud'],
    color: '#FF0000',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="currentColor" aria-hidden="true">
        <path d="M14.4 4H21v16L14.4 4zM9.6 4H3v16L9.6 4zM12 9.9l4.1 10.1h-2.8l-1.2-3.2h-2.9L12 9.9z" />
      </svg>
    ),
  },
  {
    match: ['microsoft', 'office', '365', 'onedrive'],
    color: '#0078D4',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="currentColor" aria-hidden="true">
        <rect x="3.5" y="3.5" width="7.8" height="7.8" rx="1" />
        <rect x="12.7" y="3.5" width="7.8" height="7.8" rx="1" opacity="0.82" />
        <rect x="3.5" y="12.7" width="7.8" height="7.8" rx="1" opacity="0.82" />
        <rect x="12.7" y="12.7" width="7.8" height="7.8" rx="1" opacity="0.65" />
      </svg>
    ),
  },
  {
    match: ['steam', 'стим'],
    color: '#1B2838',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="15" cy="9" r="3.4" />
        <circle cx="8" cy="15.8" r="2.3" />
        <path d="M10 14.3l3.2-2.6" />
      </svg>
    ),
  },
  {
    match: ['midjourney', 'cursor', 'perplexity'],
    color: '#111827',
    render: (cls) => (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7L12 3z" />
      </svg>
    ),
  },
];

export function findBrandMatch(name: string): BrandMatch | undefined {
  const lower = name.trim().toLowerCase();
  if (!lower) return undefined;
  return BRAND_MARKS.find((item) => item.match.some((kw) => lower.includes(kw)));
}

export function ServiceIcon({ name, color, size = 'md' }: ServiceIconProps) {
  const brand = findBrandMatch(name);
  const bg = color || brand?.color || '#102A21';

  const boxClass =
    size === 'sm'
      ? 'h-5 w-5 rounded-md'
      : size === 'lg'
        ? 'h-12 w-12 rounded-2xl'
        : 'h-11 w-11 rounded-2xl';

  const iconClass =
    size === 'sm' ? 'h-3.5 w-3.5' : size === 'lg' ? 'h-6 w-6' : 'h-6 w-6';

  const textClass =
    size === 'sm' ? 'text-[10px]' : size === 'lg' ? 'text-lg' : 'text-base';

  return (
    <div
      className={`flex shrink-0 items-center justify-center font-bold text-white shadow-sm ${boxClass}`}
      style={{ backgroundColor: bg }}
    >
      {brand ? brand.render(iconClass) : (
        <span className={textClass}>{(name.trim().slice(0, 1) || 'S').toUpperCase()}</span>
      )}
    </div>
  );
}
