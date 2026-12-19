import React from 'react';

export function SocialyxLogo({ size = 32, darkText = false }: { size?: number; darkText?: boolean }) {
  return (
    <span className="inline-flex items-center gap-gutter-sm shrink-0">
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#155EEF" />
        <path
          d="M9.5 11.5C9.5 10.3954 10.3954 9.5 11.5 9.5H20.5C21.6046 9.5 22.5 10.3954 22.5 11.5C22.5 12.6046 21.6046 13.5 20.5 13.5H13.5V15.5H18.5C20.7091 15.5 22.5 17.2909 22.5 19.5C22.5 21.7091 20.7091 23.5 18.5 23.5H11.5C10.3954 23.5 9.5 22.6046 9.5 21.5C9.5 20.3954 10.3954 19.5 11.5 19.5H18.5V17.5H13.5C11.2909 17.5 9.5 15.7091 9.5 13.5V11.5Z"
          fill="#FFFFFF"
        />
      </svg>
      <span
        className={`font-title text-title-lg tracking-tight ${
          darkText ? 'text-on-dark-surface' : 'text-deep-navy'
        }`}
      >
        SOCIALYX
      </span>
    </span>
  );
}

export function PlatformIcon({ platform, size = 20 }: { platform: string; size?: number }) {
  const p = platform.toLowerCase();
  if (p === 'instagram') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke="#E1306C" strokeWidth="2" />
        <circle cx="12" cy="12" r="4.2" stroke="#E1306C" strokeWidth="2" />
        <circle cx="17.5" cy="6.5" r="1.3" fill="#E1306C" />
      </svg>
    );
  }
  if (p === 'facebook') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
        <circle cx="12" cy="12" r="10" fill="#1877F2" />
        <path
          d="M13.5 21.8V13.8H16.1L16.5 10.7H13.5V8.7C13.5 7.8 13.8 7.2 15 7.2H16.6V4.4C16.3 4.4 15.3 4.3 14.2 4.3C11.8 4.3 10.2 5.7 10.2 8.4V10.7H7.6V13.8H10.2V21.8H13.5Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }
  if (p === 'linkedin') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
        <rect x="2" y="2" width="20" height="20" rx="4" fill="#0A66C2" />
        <path
          d="M7.2 9.5H9.8V17.8H7.2V9.5ZM8.5 5.6C9.3 5.6 10 6.3 10 7.1C10 7.9 9.3 8.6 8.5 8.6C7.7 8.6 7 7.9 7 7.1C7 6.3 7.7 5.6 8.5 5.6ZM11.4 9.5H13.9V10.6C14.3 9.9 15.2 9.3 16.4 9.3C18.8 9.3 19.3 10.9 19.3 12.9V17.8H16.7V13.4C16.7 12.4 16.7 11.1 15.3 11.1C13.9 11.1 13.7 12.2 13.7 13.3V17.8H11.4V9.5Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }
  if (p === 'youtube') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
        <rect x="2" y="4.5" width="20" height="15" rx="4" fill="#DC2626" />
        <polygon points="10,9 16,12 10,15" fill="#FFFFFF" />
      </svg>
    );
  }
  if (p === 'tiktok') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#102A56" />
        <path
          d="M14.2 6.5V14.1C14.2 15.7 12.9 17 11.3 17C9.7 17 8.4 15.7 8.4 14.1C8.4 12.6 9.5 11.4 11 11.2V13.2C10.5 13.3 10.1 13.7 10.1 14.1C10.1 14.7 10.6 15.2 11.3 15.2C12 15.2 12.5 14.7 12.5 14.1V6.5H14.2ZM14.2 8.2C15.1 9.2 16.3 9.7 17.5 9.8V11.6C16.2 11.5 15.1 11 14.2 10.2V8.2Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }
  if (p === 'pinterest') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
        <circle cx="12" cy="12" r="10" fill="#E60023" />
        <path
          d="M12.2 6.8C9.2 6.8 7.5 8.8 7.5 11C7.5 12.2 8.1 13.2 9.1 13.5C9.3 13.6 9.4 13.5 9.4 13.3L9.6 12.6C9.6 12.4 9.6 12.3 9.5 12.2C9.2 11.8 9 11.4 9 10.8C9 9.3 10.2 8.1 12 8.1C13.6 8.1 14.6 9.1 14.6 10.6C14.6 12.4 13.7 13.7 12.5 13.7C11.9 13.7 11.4 13.2 11.6 12.6L12.1 10.5C12.2 10.1 12 9.7 11.5 9.7C11 9.7 10.5 10.3 10.5 11C10.5 11.5 10.7 11.8 10.7 11.8L10 14.8C9.8 15.6 9.9 16.7 10 17C10 17.1 10.2 17.1 10.3 17C10.5 16.7 11 15.8 11.2 15L11.6 13.5C11.9 14 12.5 14.3 13.1 14.3C15 14.3 16.3 12.6 16.3 10.5C16.3 8.4 14.6 6.8 12.2 6.8Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
      <rect x="2" y="2" width="20" height="20" rx="4" fill="#14233B" />
      <path d="M7.5 7.5L16.5 16.5M16.5 7.5L7.5 16.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function MediaArtwork({
  kind,
  accent,
  previewDataUrl,
  alt,
}: {
  kind: 'dashboard-ui' | 'video-reel' | 'brand-kit' | 'carousel-slide' | 'promo';
  accent: 'light' | 'navy' | 'slate';
  previewDataUrl?: string;
  alt?: string;
}) {
  if (previewDataUrl) {
    return (
      <img
        src={previewDataUrl}
        alt={alt || 'Uploaded media preview'}
        className="w-full h-full object-cover"
        referrerPolicy="no-referrer"
      />
    );
  }
  const bg = accent === 'navy' ? '#102A56' : accent === 'slate' ? '#F1F5F9' : '#EFF6FF';
  const fg = accent === 'navy' ? '#FFFFFF' : '#102A56';
  const blue = '#155EEF';

  if (kind === 'dashboard-ui') {
    return (
      <svg viewBox="0 0 320 220" className="w-full h-full object-cover" aria-hidden="true">
        <rect width="320" height="220" fill={bg} />
        <rect x="24" y="24" width="272" height="172" rx="10" fill="#FFFFFF" stroke="#E5EAF2" />
        <rect x="40" y="40" width="84" height="12" rx="4" fill={blue} />
        <rect x="40" y="64" width="110" height="54" rx="6" fill="#EFF6FF" />
        <rect x="162" y="64" width="118" height="54" rx="6" fill="#F7F9FC" stroke="#E5EAF2" />
        <path d="M52 104 L74 86 L94 96 L136 74" stroke={blue} strokeWidth="3" fill="none" strokeLinecap="round" />
        <rect x="40" y="132" width="240" height="44" rx="6" fill="#F7F9FC" />
        <rect x="52" y="144" width="140" height="8" rx="4" fill="#102A56" />
        <rect x="52" y="158" width="90" height="6" rx="3" fill="#627188" />
      </svg>
    );
  }

  if (kind === 'video-reel') {
    return (
      <svg viewBox="0 0 320 220" className="w-full h-full object-cover" aria-hidden="true">
        <rect width="320" height="220" fill="#102A56" />
        <circle cx="160" cy="100" r="46" fill="#155EEF" fillOpacity="0.25" />
        <rect x="96" y="24" width="128" height="172" rx="14" fill="#14233B" stroke="#3978F6" strokeWidth="2" />
        <rect x="112" y="44" width="96" height="90" rx="8" fill="#155EEF" fillOpacity="0.35" />
        <circle cx="160" cy="89" r="18" fill="#FFFFFF" />
        <polygon points="155,81 170,89 155,97" fill="#155EEF" />
        <rect x="112" y="148" width="76" height="8" rx="4" fill="#FFFFFF" />
        <rect x="112" y="164" width="52" height="6" rx="3" fill="#94A3B8" />
      </svg>
    );
  }

  if (kind === 'brand-kit') {
    return (
      <svg viewBox="0 0 320 220" className="w-full h-full object-cover" aria-hidden="true">
        <rect width="320" height="220" fill="#F7F9FC" />
        <rect x="28" y="30" width="120" height="160" rx="10" fill="#155EEF" />
        <text x="46" y="78" fill="#FFFFFF" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="28" fontWeight="700">
          Aa
        </text>
        <rect x="46" y="146" width="84" height="8" rx="4" fill="#FFFFFF" fillOpacity="0.8" />
        <rect x="164" y="30" width="128" height="74" rx="10" fill="#FFFFFF" stroke="#E5EAF2" />
        <circle cx="194" cy="67" r="16" fill="#102A56" />
        <circle cx="230" cy="67" r="16" fill="#155EEF" />
        <circle cx="266" cy="67" r="16" fill="#DBEAFE" />
        <rect x="164" y="116" width="128" height="74" rx="10" fill="#FFFFFF" stroke="#E5EAF2" />
        <rect x="182" y="138" width="92" height="10" rx="5" fill="#102A56" />
        <rect x="182" y="158" width="64" height="8" rx="4" fill="#627188" />
      </svg>
    );
  }

  if (kind === 'carousel-slide') {
    return (
      <svg viewBox="0 0 320 220" className="w-full h-full object-cover" aria-hidden="true">
        <rect width="320" height="220" fill="#EFF6FF" />
        <rect x="34" y="28" width="160" height="164" rx="12" fill="#FFFFFF" stroke="#E5EAF2" />
        <rect x="52" y="48" width="46" height="18" rx="9" fill="#EFF6FF" />
        <rect x="52" y="80" width="120" height="14" rx="4" fill="#102A56" />
        <rect x="52" y="102" width="96" height="10" rx="4" fill="#627188" />
        <rect x="52" y="138" width="84" height="28" rx="6" fill="#155EEF" />
        <rect x="208" y="42" width="92" height="136" rx="10" fill="#102A56" />
        <circle cx="254" cy="96" r="24" fill="#3978F6" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 220" className="w-full h-full object-cover" aria-hidden="true">
      <rect width="320" height="220" fill={bg} />
      <circle cx="240" cy="60" r="64" fill="#3978F6" fillOpacity="0.18" />
      <rect x="36" y="48" width="180" height="124" rx="12" fill="#FFFFFF" stroke="#E5EAF2" />
      <rect x="56" y="72" width="112" height="14" rx="4" fill={fg === '#FFFFFF' ? '#102A56' : fg} />
      <rect x="56" y="96" width="140" height="10" rx="4" fill="#627188" />
      <rect x="56" y="128" width="76" height="24" rx="6" fill={blue} />
    </svg>
  );
}

export function CalendarThumb({ kind }: { kind: 'carousel' | 'video' | 'card' }) {
  if (kind === 'video') {
    return (
      <svg viewBox="0 0 160 90" className="w-full h-full object-cover" aria-hidden="true">
        <rect width="160" height="90" fill="#102A56" />
        <circle cx="80" cy="45" r="18" fill="#155EEF" />
        <polygon points="75,38 89,45 75,52" fill="#FFFFFF" />
      </svg>
    );
  }
  if (kind === 'carousel') {
    return (
      <svg viewBox="0 0 160 90" className="w-full h-full object-cover" aria-hidden="true">
        <rect width="160" height="90" fill="#EFF6FF" />
        <rect x="20" y="14" width="76" height="62" rx="6" fill="#FFFFFF" stroke="#E5EAF2" />
        <rect x="30" y="26" width="42" height="8" rx="3" fill="#102A56" />
        <rect x="30" y="40" width="54" height="6" rx="3" fill="#627188" />
        <rect x="30" y="54" width="36" height="12" rx="4" fill="#155EEF" />
        <rect x="104" y="20" width="38" height="50" rx="6" fill="#102A56" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 160 90" className="w-full h-full object-cover" aria-hidden="true">
      <rect width="160" height="90" fill="#F7F9FC" />
      <rect x="16" y="16" width="128" height="58" rx="8" fill="#FFFFFF" stroke="#E5EAF2" />
      <rect x="28" y="28" width="64" height="8" rx="3" fill="#155EEF" />
      <rect x="28" y="42" width="96" height="6" rx="3" fill="#627188" />
      <rect x="28" y="54" width="72" height="6" rx="3" fill="#E5EAF2" />
    </svg>
  );
}
