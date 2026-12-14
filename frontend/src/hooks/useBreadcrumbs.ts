import { useLocation } from 'react-router-dom';
import { BreadcrumbItem } from '../types/navigation';
import { NAVIGATION_ITEMS } from '../constants/navigation';

export function useBreadcrumbs(): BreadcrumbItem[] {
  const location = useLocation();
  const path = location.pathname;

  if (path === '/' || path === '/dashboard') {
    return [{ label: 'Dashboard', path: '/dashboard' }];
  }

  const items: BreadcrumbItem[] = [{ label: 'Dashboard', path: '/dashboard' }];

  const currentNav = NAVIGATION_ITEMS.find((item) => item.path === path);
  if (currentNav) {
    items.push({ label: currentNav.label, path: currentNav.path });
  } else {
    // Fallback for custom or nested paths
    const segments = path.split('/').filter(Boolean);
    let currentPath = '';

    segments.forEach((segment) => {
      currentPath += `/${segment}`;
      const matchingNav = NAVIGATION_ITEMS.find((item) => item.path === currentPath);
      const label = matchingNav
        ? matchingNav.label
        : segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');

      items.push({ label, path: currentPath });
    });
  }

  return items;
}
