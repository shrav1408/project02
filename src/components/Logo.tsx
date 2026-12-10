import { Link } from 'react-router-dom';
import { FileStack } from 'lucide-react';

export function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const box = size === 'lg' ? 'h-11 w-11 rounded-2xl' : 'h-9 w-9 rounded-xl';
  const icon = size === 'lg' ? 'h-6 w-6' : 'h-5 w-5';
  const text = size === 'lg' ? 'text-2xl' : 'text-xl';
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span
        className={`${box} flex items-center justify-center bg-gradient-to-br from-navy-800 to-navy-950 shadow-sm`}
      >
        <FileStack className={`${icon} text-skyblue-400`} />
      </span>
      <span className={`font-display ${text} font-bold tracking-tight text-navy-900`}>
        Brief<span className="text-skyblue-600">Ready</span>
      </span>
    </Link>
  );
}
