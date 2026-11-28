import React, { useEffect, useRef, useState } from 'react';

/**
 * ScrollReveal component that animates its children when scrolled into view.
 * Directions: 'up' | 'down' | 'left' | 'right' | 'zoom' | 'blur'
 */
export default function ScrollReveal({
  children,
  direction = 'up',
  delay = 0,
  duration = 700,
  className = '',
  threshold = 0.15,
  once = false
}) {
  const [isVisible, setIsVisible] = useState(false);
  const domRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (once) observer.unobserve(entry.target);
        } else if (!once) {
          setIsVisible(false);
        }
      },
      {
        threshold,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    const currentRef = domRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, [threshold, once]);

  const getTransformClasses = () => {
    if (isVisible) {
      return 'opacity-100 translate-x-0 translate-y-0 scale-100 blur-0';
    }

    switch (direction) {
      case 'left':
        return 'opacity-0 -translate-x-16 translate-y-0 scale-95 blur-[2px]';
      case 'right':
        return 'opacity-0 translate-x-16 translate-y-0 scale-95 blur-[2px]';
      case 'down':
        return 'opacity-0 translate-x-0 -translate-y-16 scale-95 blur-[2px]';
      case 'zoom':
        return 'opacity-0 translate-x-0 translate-y-0 scale-75 blur-[4px]';
      case 'blur':
        return 'opacity-0 translate-x-0 translate-y-0 scale-100 blur-[8px]';
      case 'up':
      default:
        return 'opacity-0 translate-x-0 translate-y-16 scale-95 blur-[2px]';
    }
  };

  return (
    <div
      ref={domRef}
      style={{
        transitionDuration: `${duration}ms`,
        transitionDelay: `${delay}ms`
      }}
      className={`transform transition-all ease-out will-change-transform ${getTransformClasses()} ${className}`}
    >
      {children}
    </div>
  );
}
