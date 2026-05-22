import { useId, type InputHTMLAttributes } from 'react'
import { clsx } from 'clsx'
import styles from './Input.module.css'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
}

export function Input({ label, className = '', id, ...props }: InputProps) {
  const defaultId = useId()
  const inputId = id || defaultId

  return (
    <div className={styles.wrapper}>
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}
      <input 
        id={inputId} 
        className={clsx(styles.input, className)} 
        {...props} 
      />
    </div>
  )
}
