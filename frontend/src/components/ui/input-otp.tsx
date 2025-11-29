import * as React from 'react'
import { OTPInput, OTPInputContext, type OTPInputProps } from 'input-otp'
import { Minus } from 'lucide-react'

import { cn } from '@/lib/utils/common.util'

// ---------- InputOTP ----------
const InputOTP = React.forwardRef<
  React.ComponentRef<typeof OTPInput>,
  OTPInputProps & {
    className?: string
    containerClassName?: string
  }
>(({ className, containerClassName, ...props }, ref) => (
  <OTPInput
    ref={ref}
    containerClassName={cn('flex items-center gap-2 has-[:disabled]:opacity-50', containerClassName)}
    className={cn('disabled:cursor-not-allowed', className)}
    {...props}
  />
))
InputOTP.displayName = 'InputOTP'

// ---------- InputOTPGroup ----------
const InputOTPGroup = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn('flex items-center', className)} {...props} />,
)
InputOTPGroup.displayName = 'InputOTPGroup'

// ---------- InputOTPSlot ----------
interface InputOTPSlotProps extends React.HTMLAttributes<HTMLDivElement> {
  index: number
}

const InputOTPSlot = React.forwardRef<HTMLDivElement, InputOTPSlotProps>(({ index, className, ...props }, ref) => {
  const inputOTPContext = React.useContext(OTPInputContext)

  if (!inputOTPContext) {
    throw new Error('InputOTPSlot must be used within <InputOTP>')
  }

  const { char, hasFakeCaret, isActive } = inputOTPContext.slots[index]

  return (
    <div
      ref={ref}
      className={cn(
        'border-input relative flex h-9 w-9 items-center justify-center border-y border-r text-sm shadow-sm transition-all first:rounded-l-md first:border-l last:rounded-r-md',
        isActive && 'ring-ring z-10 ring-1',
        className,
      )}
      {...props}
    >
      {char}
      {hasFakeCaret && (
        <div className='pointer-events-none absolute inset-0 flex items-center justify-center'>
          <div className='animate-caret-blink bg-foreground h-4 w-px duration-1000' />
        </div>
      )}
    </div>
  )
})
InputOTPSlot.displayName = 'InputOTPSlot'

// ---------- InputOTPSeparator ----------
const InputOTPSeparator = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ ...props }, ref) => (
    <div ref={ref} role='separator' {...props}>
      <Minus />
    </div>
  ),
)
InputOTPSeparator.displayName = 'InputOTPSeparator'

// ---------- Exports ----------
export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }
