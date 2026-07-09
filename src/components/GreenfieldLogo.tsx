import React from 'react';

interface GreenfieldLogoProps {
  className?: string;
  variant?: 'full' | 'compact' | 'circles-only';
  size?: 'sm' | 'md' | 'lg';
}

export const GreenfieldLogo: React.FC<GreenfieldLogoProps> = ({
  className = '',
  variant = 'full',
  size = 'md'
}) => {
  // Brand colors extracted from user's attached logo image:
  // - Outer circles: light mint green (#c3ecd4)
  // - Middle purple circles: deep violet (#7a4f9e)
  // - Middle green circles: vibrant emerald (#39a66d)
  // - Text: Solid dark charcoal (#1a1a1a)

  const circleGrid = [
    // Row 1
    ['mint', 'mint', 'mint', 'mint'],
    // Row 2
    ['mint', 'purple', 'green', 'mint'],
    // Row 3
    ['mint', 'green', 'purple', 'mint'],
    // Row 4
    ['mint', 'mint', 'mint', 'mint']
  ];

  const getColorClass = (type: string) => {
    switch (type) {
      case 'purple':
        return 'bg-[#7a4f9e]';
      case 'green':
        return 'bg-[#39a66d]';
      case 'mint':
      default:
        return 'bg-[#c3ecd4]';
    }
  };

  const getCirclesSize = () => {
    switch (size) {
      case 'sm':
        return { gap: 'gap-0.5', circle: 'w-1.5 h-1.5' };
      case 'lg':
        return { gap: 'gap-2', circle: 'w-4 h-4' };
      case 'md':
      default:
        return { gap: 'gap-1', circle: 'w-2.5 h-2.5' };
    }
  };

  const { gap, circle } = getCirclesSize();

  const renderCircles = () => (
    <div className={`grid grid-cols-4 ${gap} shrink-0`} id="greenfield-logo-circles">
      {circleGrid.flat().map((colorType, idx) => (
        <div
          key={idx}
          className={`${circle} rounded-full transition-transform hover:scale-110 duration-200 ${getColorClass(colorType)}`}
        />
      ))}
    </div>
  );

  if (variant === 'circles-only') {
    return <div className={`inline-block ${className}`}>{renderCircles()}</div>;
  }

  if (variant === 'compact') {
    return (
      <div className={`flex items-center gap-3 ${className}`} id="greenfield-logo-compact">
        {renderCircles()}
        <div className="flex flex-col text-left">
          <span className="font-sans font-extrabold tracking-wider text-sm leading-none text-gray-900 select-none">
            GREENFIELD
          </span>
          <span className="font-sans font-bold tracking-[0.22em] text-[10px] leading-none text-gray-700 select-none">
            SCHOOL
          </span>
        </div>
      </div>
    );
  }

  // Full stacked logo variant
  return (
    <div className={`flex flex-col items-center text-center ${className}`} id="greenfield-logo-full">
      <div className="mb-4">
        {renderCircles()}
      </div>
      <div className="flex flex-col">
        <h1 className="font-sans font-extrabold tracking-widest text-xl leading-none text-gray-900 md:text-2xl">
          GREENFIELD
        </h1>
        <h2 className="font-sans font-bold tracking-[0.23em] text-sm leading-normal text-gray-700 md:text-base">
          SCHOOL
        </h2>
      </div>
    </div>
  );
};
