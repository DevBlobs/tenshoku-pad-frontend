import type { HTMLAttributes } from 'react'
import { clsx } from 'clsx'
import styles from './Card.module.css'

export type CardProps = HTMLAttributes<HTMLDivElement>

export function Card({ className = '', children, ...props }: CardProps) {
  return (
    <div className={clsx(styles.root, className)} {...props}>
      {children}
    </div>
  )
}
