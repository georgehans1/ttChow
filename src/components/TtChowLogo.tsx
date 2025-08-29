import { ChefHat } from 'lucide-react';

interface TtChowLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export function TtChowLogo({ size = 'md', showIcon = true }: TtChowLogoProps) {
  const sizeClasses = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-3xl'
  };

  const iconSizes = {
    sm: 'h-5 w-5',
    md: 'h-6 w-6',
    lg: 'h-8 w-8'
  };

  return (
    <div className="flex items-center space-x-2">
      {showIcon && (
        <div className="relative">
          <ChefHat className={`${iconSizes[size]} text-orange-500`} />
          <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full"></div>
        </div>
      )}
      <span className={`font-bold ${sizeClasses[size]} bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent`}>
        ttChow
      </span>
    </div>
  );
}