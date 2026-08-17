import { Droplet } from 'lucide-react';
import { optimizeImage } from '../utils/cloudinary';
interface NoteChipProps {
    name: string;
    imageUrl?: string;
    size?: 'sm' | 'md';
}

export function NoteChip({ name, imageUrl, size = 'sm' }: NoteChipProps) {
    const boxSize = size === 'sm' ? 'w-12 h-12' : 'w-16 h-16';
    const textSize = size === 'sm' ? 'text-[11px]' : 'text-xs';

    return (
        <div className="flex flex-col items-center gap-1 w-16">
            <div className={`${boxSize} rounded-full overflow-hidden border border-amber-300 bg-amber-50 flex items-center justify-center flex-shrink-0 relative`}>
                {imageUrl ? (
                    <img
                        src={optimizeImage(imageUrl, 96)}
                        alt={name}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                        onLoad={(e) => e.currentTarget.classList.remove('opacity-0')}
                        style={{ transition: 'opacity 0.2s' }}
                    />
                ) : (
                    <Droplet className="w-1/2 h-1/2 text-amber-400/50" />
                )}
            </div>
            <span className={`${textSize} text-amber-800 text-center leading-tight line-clamp-2`}>
                {name}
            </span>
        </div>
    );
}