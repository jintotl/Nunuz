/** Signature element: soft cloud wave separating page sections. */
export function CloudDivider({ flip = false, className = "" }: { flip?: boolean; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 56"
      preserveAspectRatio="none"
      className={`cloud-divider ${flip ? "rotate-180" : ""} ${className}`}
    >
      <path
        d="M0,32 C120,8 240,8 360,28 C480,48 600,48 720,28 C840,8 960,8 1080,28 C1200,48 1320,48 1440,32 L1440,56 L0,56 Z"
        fill="currentColor"
      />
    </svg>
  );
}
