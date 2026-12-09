import type { ImgHTMLAttributes } from 'react';
import type { Photo } from '../servicePhotos';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'onError'> & { photo: Photo };

export default function ClubPhoto({ photo, ...props }: Props) {
  return (
    <img
      {...props}
      src={photo.local}
      referrerPolicy="no-referrer"
      onError={(event) => {
        const image = event.currentTarget;
        if (image.getAttribute('src') !== photo.remote) {
          image.src = photo.remote;
        }
      }}
    />
  );
}
