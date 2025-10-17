import { useLayoutEffect } from 'react';

export const usePreventScroll = (isOpen: boolean) => {
  useLayoutEffect(() => {
    const mainContent = document.getElementById('app-content');
    const html = document.documentElement;
    
    if (isOpen) {
      // Store the current scroll position
      const scrollY = window.scrollY;
      
      // Lock the background content
      if (mainContent) {
        mainContent.style.position = 'fixed';
        mainContent.style.top = `-${scrollY}px`;
        mainContent.style.width = '100%';
        mainContent.style.overflow = 'hidden';
      }
      
      // Prevent html/body scrolling
      html.style.overflow = 'hidden';
    } else {
      // Restore scrolling and position
      if (mainContent) {
        const scrollY = mainContent.style.top;
        mainContent.style.position = '';
        mainContent.style.top = '';
        mainContent.style.width = '';
        mainContent.style.overflow = '';
        window.scrollTo(0, parseInt(scrollY || '0') * -1);
      }
      
      // Restore html/body scrolling
      html.style.overflow = '';
    }

    return () => {
      // Cleanup
      if (mainContent) {
        mainContent.style.position = '';
        mainContent.style.top = '';
        mainContent.style.width = '';
        mainContent.style.overflow = '';
      }
      html.style.overflow = '';
    };
  }, [isOpen]);
};