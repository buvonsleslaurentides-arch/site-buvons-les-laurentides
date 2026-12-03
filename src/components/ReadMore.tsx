import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface ReadMoreProps {
  text: string;
  maxLength?: number;
  className?: string;
}

export function ReadMore({ text, maxLength = 150, className = '' }: ReadMoreProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!text) {
    return null;
  }

  const shouldTruncate = text.length > maxLength;

  if (!shouldTruncate) {
    return <p className={className}>{text}</p>;
  }

  const displayText = isExpanded ? text : text.slice(0, maxLength) + '...';

  return (
    <div>
      <p className={className}>{displayText}</p>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="mt-2 flex items-center gap-1 text-sm font-medium text-[#CF9163] hover:text-[#9C4614] transition-colors"
        aria-expanded={isExpanded}
      >
        {isExpanded ? (
          <>
            <span>Lire moins</span>
            <ChevronUp className="w-4 h-4" />
          </>
        ) : (
          <>
            <span>Lire plus</span>
            <ChevronDown className="w-4 h-4" />
          </>
        )}
      </button>
    </div>
  );
}
