export default function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="Clinic Lead CRM logo">
      <defs>
        <linearGradient id="clinic-logo-gradient" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#312e81" />
          <stop offset="0.55" stopColor="#4f46e5" />
          <stop offset="1" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill="url(#clinic-logo-gradient)" />
      <path d="M45.5 21.5A15.5 15.5 0 1 0 45.5 42.5" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M20 32h7l3-7 5 14 3.5-7H45" fill="none" stroke="#ddd6fe" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="48" cy="18" r="3.2" fill="#fff" />
    </svg>
  );
}
