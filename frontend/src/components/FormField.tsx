import type { InputHTMLAttributes } from 'react'

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: string
}

export function FormField({ label, hint, id, ...inputProps }: FormFieldProps) {
  const inputId = id || inputProps.name
  return <div className="space-y-2.5">
    <div className="flex items-center justify-between">
      <label htmlFor={inputId} className="text-[13px] font-semibold text-slate-300">{label}</label>
      {hint && <span className="text-[11px] text-slate-500">{hint}</span>}
    </div>
    <input id={inputId} className="form-input" {...inputProps} />
  </div>
}
