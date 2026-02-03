export function ChakamLogo({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Organic rounded square petals */}
      <path
        d="M15 15 C15 5, 5 5, 5 15 L5 35 C5 40, 10 45, 15 45 L35 45 C40 45, 45 40, 45 35 L45 15 C45 10, 40 5, 35 5 L15 5 C10 5, 5 10, 5 15"
        fill="currentColor"
        className="text-primary"
      />
      <path
        d="M65 15 C65 5, 55 5, 55 15 L55 35 C55 40, 60 45, 65 45 L85 45 C90 45, 95 40, 95 35 L95 15 C95 10, 90 5, 85 5 L65 5 C60 5, 55 10, 55 15"
        fill="currentColor"
        className="text-primary"
      />
      <path
        d="M65 65 C65 55, 55 55, 55 65 L55 85 C55 90, 60 95, 65 95 L85 95 C90 95, 95 90, 95 85 L95 65 C95 60, 90 55, 85 55 L65 55 C60 55, 55 60, 55 65"
        fill="currentColor"
        className="text-primary"
      />
      <path
        d="M15 65 C15 55, 5 55, 5 65 L5 85 C5 90, 10 95, 15 95 L35 95 C40 95, 45 90, 45 85 L45 65 C45 60, 40 55, 35 55 L15 55 C10 55, 5 60, 5 65"
        fill="currentColor"
        className="text-primary"
      />
      {/* Center circle */}
      <circle cx="50" cy="50" r="15" fill="currentColor" className="text-primary-foreground/20" />
      <circle cx="50" cy="50" r="10" fill="currentColor" className="text-primary-foreground" />
    </svg>
  )
}

export function ChakamIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Simplified version for small sizes */}
      <rect x="5" y="5" width="35" height="35" rx="8" fill="currentColor" />
      <rect x="60" y="5" width="35" height="35" rx="8" fill="currentColor" />
      <rect x="60" y="60" width="35" height="35" rx="8" fill="currentColor" />
      <rect x="5" y="60" width="35" height="35" rx="8" fill="currentColor" />
      <circle cx="50" cy="50" r="12" fill="currentColor" opacity="0.3" />
    </svg>
  )
}
