/**
 * Decorative "chart" wave at the bottom of every auth screen (Figma node
 * 145:60083). Geometry is the Figma export; fills come from the
 * `illustration-wave-*` tokens so the wave follows light / dark mode.
 *
 * The Figma frame is 1440×432 at the bottom of a 900 high page (48%); the
 * exported SVG is padded on every side for the 50px blur, hence the negative inset.
 */
export function AuthWave() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%]">
      <div className="absolute inset-[-8.86%_-6.94%_-23.15%_-6.94%]">
        <svg
          className="block size-full"
          viewBox="0 0 1640 570.286"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <filter
              id="auth-wave-blur"
              x="0"
              y="-61.7143"
              width="1640"
              height="632"
              filterUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur stdDeviation="50" />
            </filter>
          </defs>
          <g filter="url(#auth-wave-blur)">
            <path
              opacity="0.55"
              d="M100 192.571C320 305.714 520 408.571 820 377.714C1120 346.857 1280 213.143 1540 100V470.286H100V192.571Z"
              className="fill-illustration-wave-2"
            />
            <path
              opacity="0.35"
              d="M100 295.429C360 377.714 620 449.714 920 408.571C1220 367.429 1360 274.857 1540 233.714V470.286H100V295.429Z"
              className="fill-illustration-wave-3"
            />
            <path
              opacity="0.8"
              d="M100 377.714C400 429.143 700 470.286 1000 449.714C1300 429.143 1400 377.714 1540 367.429V470.286H100V377.714Z"
              className="fill-illustration-wave-1"
            />
          </g>
        </svg>
      </div>
    </div>
  )
}
