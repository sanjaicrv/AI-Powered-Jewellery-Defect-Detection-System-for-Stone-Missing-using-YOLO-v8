import { ReactNode } from 'react';

export interface BaseComponentProps {
  children?: ReactNode;
  className?: string;
}

export type StatusType = 'success' | 'warning' | 'error' | 'info' | 'neutral';
