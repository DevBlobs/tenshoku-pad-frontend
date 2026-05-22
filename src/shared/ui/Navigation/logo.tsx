import type { ImgHTMLAttributes } from 'react'

export interface LogoProps extends ImgHTMLAttributes<HTMLImageElement> {
  width?: number
  height?: number
}

export function Logo({ width = 50, height = 50, ...props }: LogoProps) {
  return (
    <img
      src="/logo_really_transparent_300.png"
      alt="Tenshoku Pad"
      width={width}
      height={height}
      {...props}
    />
  )
}
