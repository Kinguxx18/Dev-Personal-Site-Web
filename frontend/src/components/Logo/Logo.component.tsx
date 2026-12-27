type LogoProps = {
  className?: string
}

// Black hole with a crown. It takes the text color; public/favicon.svg is a
// simpler version for the browser tab.
function Logo({ className = '' }: LogoProps) {
  return (
    <svg className={`logo ${className}`} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        className="logo__shape"
        fill="currentColor"
        d="M20 23L15 7L25 12.5L32 2L39 12.5L49 7L44 23Q32 16 20 23Z"
      />
      <path
        className="logo__stroke"
        pathLength="1"
        stroke="currentColor"
        strokeWidth="6"
        d="M16.4 37.5A16 16 0 0 1 47.6 37.5"
      />
      <path
        className="logo__stroke"
        pathLength="1"
        stroke="currentColor"
        strokeWidth="5"
        d="M17.9 48.5A16 16 0 0 0 46.1 48.5"
      />
      <path className="logo__shape" fill="currentColor" d="M0 43Q32 36.5 64 43Q32 49.5 0 43Z" />
    </svg>
  )
}

export default Logo
