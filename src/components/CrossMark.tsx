// The church's brand mark: a simplified Ethiopian cross. public/favicon.svg mirrors it.
export function CrossMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" fill="none">
      <g stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path d="M32 10v44M12 30h40" />
        <path d="M32 21l9 9-9 9-9-9z" fill="currentColor" fillOpacity=".25" />
        <path
          d="M32 6l4 4-4 4-4-4zM8 30l4-4 4 4-4 4zM56 30l-4 4-4-4 4-4zM32 50l4 4-4 4-4-4z"
          fill="currentColor"
        />
      </g>
    </svg>
  );
}
