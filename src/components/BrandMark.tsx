interface BrandMarkProps {
  onClick?: () => void;
  size?: 'md' | 'sm';
}

export function BrandMark({ onClick, size = 'md' }: BrandMarkProps) {
  const boxClass = size === 'sm' ? 'w-8 h-8' : 'w-9 h-9';
  const iconClass = size === 'sm' ? 'text-title-md' : 'text-headline-sm';

  if (!onClick) {
    return (
      <div className="flex items-center gap-gutter-sm shrink-0">
        <div
          className={`${boxClass} rounded bg-primary text-on-primary flex items-center justify-center`}
        >
          <span className={`material-symbols-outlined ${iconClass}`} aria-hidden="true">
            hub
          </span>
        </div>
        <span className="font-headline text-headline-sm text-secondary whitespace-nowrap">
          CareerConnect
        </span>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-gutter-sm shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded cursor-pointer"
    >
      <div
        className={`${boxClass} rounded bg-primary text-on-primary flex items-center justify-center`}
      >
        <span className={`material-symbols-outlined ${iconClass}`} aria-hidden="true">
          hub
        </span>
      </div>
      <span className="font-headline text-headline-sm text-secondary whitespace-nowrap">
        CareerConnect
      </span>
    </button>
  );
}
