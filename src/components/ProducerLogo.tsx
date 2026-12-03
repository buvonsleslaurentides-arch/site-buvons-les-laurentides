import { Building2 } from 'lucide-react';
import { SUPABASE_URL } from '../lib/supabase';

interface ProducerLogoProps {
  logoUrl: string | null;
  producerName: string;
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

const STORAGE_URL = `${SUPABASE_URL}/storage/v1/object/public/producer-logos/`;

export function ProducerLogo({ logoUrl, producerName, size = 'medium', className = '' }: ProducerLogoProps) {
  const sizeClasses = {
    small: 'w-12 h-12',
    medium: 'w-20 h-20',
    large: 'w-32 h-32',
  };

  const iconSizes = {
    small: 'w-6 h-6',
    medium: 'w-10 h-10',
    large: 'w-16 h-16',
  };

  const getLogoSrc = (url: string | null): string | null => {
    if (!url) return null;

    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }

    return `${STORAGE_URL}${url}`;
  };

  const logoSrc = getLogoSrc(logoUrl);

  if (!logoSrc) {
    return (
      <div
        className={`${sizeClasses[size]} ${className} rounded-lg bg-gradient-to-br from-[#536A58] to-[#4B5A43] flex items-center justify-center flex-shrink-0`}
        title={producerName}
      >
        <Building2 className={`${iconSizes[size]} text-white/70`} />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClasses[size]} ${className} rounded-lg overflow-hidden bg-white border-2 border-[#536A58]/10 flex items-center justify-center flex-shrink-0`}
      title={producerName}
    >
      <img
        src={logoSrc}
        alt={`Logo de ${producerName}`}
        className="w-full h-full object-contain p-1"
        onError={(e) => {
          const target = e.target as HTMLImageElement;
          target.style.display = 'none';
          const parent = target.parentElement;
          if (parent) {
            parent.innerHTML = `
              <div class="w-full h-full rounded-lg bg-gradient-to-br from-[#536A58] to-[#4B5A43] flex items-center justify-center">
                <svg class="${iconSizes[size]} text-white/70" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/>
                  <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/>
                  <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/>
                  <path d="M10 6h4"/>
                  <path d="M10 10h4"/>
                  <path d="M10 14h4"/>
                  <path d="M10 18h4"/>
                </svg>
              </div>
            `;
          }
        }}
      />
    </div>
  );
}
