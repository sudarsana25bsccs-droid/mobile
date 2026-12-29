interface BookCoverProps {
  title: string;
  emoji: string;
  gradient: string;
  size?: 'sm' | 'md' | 'lg';
}

export function BookCover({
  title,
  emoji,
  gradient,
  size = 'md',
}: BookCoverProps) {
  const sizeClasses = {
    sm: 'w-12 h-16 rounded-xl text-xl',
    md: 'w-20 h-28 rounded-2xl text-3xl',
    lg: 'w-24 h-34 rounded-2xl text-4xl',
  }[size];

  return (
    <div
      className={`relative shrink-0 ${sizeClasses} bg-gradient-to-br ${gradient} shadow-md flex flex-col items-center justify-center overflow-hidden select-none border border-white/30`}
    >
      {/* Book spine highlight */}
      <div className="absolute inset-y-0 left-0 w-2 bg-black/15" />
      <div className="absolute inset-y-0 left-2 w-px bg-white/30" />
      <span className="drop-shadow-sm z-10">{emoji}</span>
      {size !== 'sm' && (
        <span className="mt-1 px-2 text-[9px] font-bold uppercase tracking-wider text-white/95 text-center line-clamp-2 leading-tight z-10">
          {title}
        </span>
      )}
    </div>
  );
}
