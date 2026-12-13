import { getImage } from 'astro:assets';
import joe from './assets/joe.jpg';

// One high-density, fingerprinted WebP shared by the bio, service and guide pages.
export function getPortrait() {
  return getImage({ src: joe, width: 400, format: 'webp', quality: 82 });
}
