import * as React from "react"
import { Checkbox as CheckboxPrimitive } from "radix-ui"

import { Icon } from "@/components/ui/icon"
import { cn } from "@/lib/utils"

/**
 * Figma "Selection control" · Type=Checkbox (node 8:3177).
 * 20px box, 6 radius, 1.5px input-edge border on the field fill;
 * On = primary fill with a 14px white check. Optional label (Body, 10px gap).
 * The whole label row is clickable, so the tap target is the full row.
 */
type CheckboxProps = React.ComponentProps<typeof CheckboxPrimitive.Root> & {
  label?: React.ReactNode
  /** Classes for the label row (only used with `label`). */
  labelClassName?: string
}

function Checkbox({ className, label, labelClassName, id: idProp, ...props }: CheckboxProps) {
  const autoId = React.useId()
  const id = idProp ?? autoId

  const box = (
    <CheckboxPrimitive.Root
      id={id}
      data-slot="checkbox"
      className={cn(
        "peer grid size-5 shrink-0 cursor-pointer place-items-center rounded-tick border-[1.5px] border-input-edge bg-field text-on-primary",
        "transition-colors duration-150 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        "data-[state=checked]:border-primary data-[state=checked]:bg-primary",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="grid place-items-center">
        <Icon name="check" size={14} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )

  if (!label) return box

  return (
    <label
      htmlFor={id}
      className={cn(
        "inline-flex min-h-8 cursor-pointer items-center gap-2.5 text-body text-text select-none",
        labelClassName
      )}
    >
      {box}
      {label}
    </label>
  )
}

export { Checkbox, type CheckboxProps }
