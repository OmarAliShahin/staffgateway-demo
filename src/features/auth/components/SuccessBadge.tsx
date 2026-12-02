import successBadge from "@/assets/illustrations/success-badge-64.svg"

/** Figma "auth-badge" (145:463508): 112px soft-accent disc with a 64px badge check. */
export function SuccessBadge() {
  const mask = `url("${successBadge}")`

  return (
    <div aria-hidden="true" className="grid size-28 shrink-0 place-items-center rounded-pill bg-accent-soft text-primary">
      <span
        className="block size-16 bg-current"
        style={{
          maskImage: mask,
          maskSize: "100% 100%",
          WebkitMaskImage: mask,
          WebkitMaskSize: "100% 100%",
        }}
      />
    </div>
  )
}
