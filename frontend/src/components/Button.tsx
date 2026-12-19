import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  busy?: boolean
  variant?: 'primary' | 'secondary' | 'ghost'
}

export function Button({ children, busy = false, variant = 'primary', className = '', disabled, ...props }: ButtonProps) {
  return <button className={`button button-${variant} ${className}`} disabled={disabled || busy} {...props}>
    {busy && <LoaderCircle size={16} className="animate-spin" />}{children}
  </button>
}
