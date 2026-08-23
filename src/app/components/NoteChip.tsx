import { optimizeImage } from '../utils/cloudinary';
import { noteTint } from '../utils/noteColor';

interface NoteChipProps {
    name: string;
    imageUrl?: string;
    size?: 'sm' | 'md';
    // Used by the comparison view to flag a note shared by 2+ perfumes.
    highlighted?: boolean;
}

export function NoteChip({ name, imageUrl, size = 'sm', highlighted = false }: NoteChipProps) {
    const boxSize = size === 'sm' ? 'w-11 h-11' : 'w-16 h-16';
    const textSize = size === 'sm' ? 'text-[11px]' : 'text-xs';
    const highlightRing = highlighted ? '0 0 0 2px #ce1126' : '';

    return (
        <div className="flex flex-col items-center gap-1.5 w-16">
            <div
                className={`${boxSize} rounded-full overflow-hidden bg-white flex items-center justify-center flex-shrink-0`}
                style={{
                    boxShadow: [!imageUrl ? `inset 0 0 0 40px ${noteTint(name)}33` : '', highlightRing]
                        .filter(Boolean)
                        .join(', ') || undefined,
                }}
            >
                {imageUrl ? (
                    <img
                        src={optimizeImage(imageUrl, 96)}
                        alt={name}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ background: noteTint(name) }}
                    />
                )}
            </div>
            <span className={`${textSize} ${highlighted ? 'text-red' : 'text-ink/60'} text-center leading-tight line-clamp-2`}>
                {name}
            </span>
        </div>
    );
}
