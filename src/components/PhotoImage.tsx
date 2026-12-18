import type { ImgHTMLAttributes } from 'react'
import { photoPath, photoSrcSet, type StudyPhoto } from '../data'

type PhotoImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> & {
  photo: StudyPhoto
  width?: 640 | 1200 | 2000
  sizes: string
  eager?: boolean
}

export function PhotoImage({ photo, width = 1200, sizes, eager = false, style, ...props }: PhotoImageProps) {
  const safeWidth = (width > photo.maxWidth ? photo.maxWidth : width) as 640 | 1200 | 2000

  return (
    <img
      {...props}
      src={photoPath(photo.slug, safeWidth, photo.folder)}
      srcSet={photoSrcSet(photo)}
      sizes={sizes}
      alt={props.alt ?? photo.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding={eager ? 'sync' : 'async'}
      fetchPriority={eager ? 'high' : 'auto'}
      style={{ objectPosition: photo.position ?? '50% 50%', ...style }}
    />
  )
}
