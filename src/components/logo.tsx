import { Film } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2 font-semibold text-lg">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <Film className="h-5 w-5" />
      </div>
      <span>VeoVerse</span>
    </div>
  );
}
