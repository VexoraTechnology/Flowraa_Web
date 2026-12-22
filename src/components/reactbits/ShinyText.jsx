/**
 * React Bits-inspired ShinyText wrapper for subtle sheen accents.
 */
export function ShinyText({ children, className = '' }) {
  return <span className={`shiny-text ${className}`}>{children}</span>;
}
