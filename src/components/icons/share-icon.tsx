import { clsx } from 'clsx/lite'
import type { ComponentProps } from 'react'

export function ShareIcon({ className, ...props }: ComponentProps<'svg'>) {
 return (
  <svg
   width={13}
   height={13}
   viewBox="0 0 13 13"
   fill="none"
   strokeWidth={1}
   role="image"
   className={clsx('inline-block', className)}
   {...props}
  >
   <path d="M6.5 8.5V0.5M6.5 0.5L3.5 3.5M6.5 0.5L9.5 3.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
   <path d="M4.5 5.5H2.5C1.94772 5.5 1.5 5.94772 1.5 6.5V11.5C1.5 12.0523 1.94772 12.5 2.5 12.5H10.5C11.0523 12.5 11.5 12.0523 11.5 11.5V6.5C11.5 5.94772 11.0523 5.5 10.5 5.5H8.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
 )
}
