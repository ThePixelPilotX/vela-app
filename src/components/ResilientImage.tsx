import { useState } from 'react';
import { Bell, CheckSquare, Clock, NotebookPen, User } from 'lucide-react';

export type FallbackKind = 'tasks' | 'reminders' | 'notifications' | 'empty' | 'avatar';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackKind: FallbackKind;
  blendMultiply?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackKind,
  blendMultiply = false,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center rounded-3xl bg-gradient-to-br from-[#D7E6E6] via-[#C3D8D8] to-[#AFC9C9] text-[#063236] ${className}`}
      >
        {fallbackKind === 'tasks' && <CheckSquare className="h-14 w-14 stroke-[1.5]" />}
        {fallbackKind === 'reminders' && <Clock className="h-14 w-14 stroke-[1.5]" />}
        {fallbackKind === 'notifications' && <Bell className="h-14 w-14 stroke-[1.5]" />}
        {fallbackKind === 'empty' && <NotebookPen className="h-14 w-14 stroke-[1.5]" />}
        {fallbackKind === 'avatar' && <User className="h-8 w-8 stroke-[1.75]" />}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} ${blendMultiply ? 'mix-blend-multiply' : ''}`}
    />
  );
}
