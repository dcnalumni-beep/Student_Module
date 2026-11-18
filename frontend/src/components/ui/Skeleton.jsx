import React from 'react';
import { cn } from '../../utils/cn';

export function Skeleton({ className = '', ...props }) {
  return (
    <div
      className={cn('skeleton-shimmer rounded-lg', className)}
      {...props}
    />
  );
}

export default Skeleton;

