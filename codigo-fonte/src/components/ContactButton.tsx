import { Magnet } from './Magnet';
import { PROFILE } from '../config/profile';

interface ContactButtonProps {
  className?: string;
  label?: string;
}

export function ContactButton({
  className = '',
  label = 'Contact Me',
}: ContactButtonProps) {
  return (
    <Magnet padding={64} magnetStrength={3}>
      <a
        href={PROFILE.instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact Me on Instagram"
        className={`contact-btn touch-manipulation inline-flex items-center justify-center cursor-pointer rounded-full px-8 py-3 sm:px-10 sm:py-3.5 md:px-12 md:py-4 text-xs sm:text-sm md:text-base font-medium uppercase tracking-widest text-white whitespace-nowrap shrink-0 transition-[transform,filter] duration-200 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.04] hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0C0C] ${className}`}
        style={{
          background:
            'linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)',
          boxShadow:
            '0px 4px 16px rgba(181, 1, 167, 0.35), 4px 4px 12px #7721B1 inset',
          outline: '2px solid #FFFFFF',
          outlineOffset: '-3px',
        }}
      >
        {label}
      </a>
    </Magnet>
  );
}
