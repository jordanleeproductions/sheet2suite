'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

export interface UseBottomSheetDragOptions {
  isOpen: boolean;
  onClose: () => void;
  /** Downward drag distance in px required to dismiss on release. Default: 105 */
  dismissThreshold?: number;
  /** Optional ref to an inner scrollable container; if scrolled down (scrollTop > 0), body drags scroll instead of dismissing. */
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  /** Restrict touch drag to mobile viewports (<= maxViewportWidth). Default: 768 */
  maxViewportWidth?: number;
}

export interface BottomSheetDragHandlers {
  dragOffsetY: number;
  isDragging: boolean;
  handleTouchStart: (e: React.TouchEvent, fromHandle?: boolean) => void;
  handleTouchMove: (e: React.TouchEvent) => void;
  handleTouchEnd: () => void;
  sheetTransformStyle: React.CSSProperties;
  backdropOpacityMultiplier: number;
}

/**
 * Mobile bottom-sheet touch drag hook with native-feeling rubber-band resistance
 * when pulled past the top edge and velocity/distance-based swipe-to-dismiss.
 */
export function useBottomSheetDrag({
  isOpen,
  onClose,
  dismissThreshold = 105,
  scrollContainerRef,
  maxViewportWidth = 768,
}: UseBottomSheetDragOptions): BottomSheetDragHandlers {
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const startYRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const activeDragRef = useRef<boolean>(false);
  const lastOffsetRef = useRef<number>(0);

  useEffect(() => {
    if (!isOpen) {
      startYRef.current = null;
      activeDragRef.current = false;
      lastOffsetRef.current = 0;
      setDragOffsetY(0);
      setIsDragging(false);
    }
  }, [isOpen]);

  const handleTouchStart = useCallback(
    (e: React.TouchEvent, fromHandle = false) => {
      if (typeof window !== 'undefined' && window.innerWidth > maxViewportWidth) return;
      if (e.touches.length !== 1) return;

      // If starting inside the scrollable body, only engage sheet drag when scrolled to the very top
      if (!fromHandle && scrollContainerRef?.current && scrollContainerRef.current.scrollTop > 2) {
        activeDragRef.current = false;
        return;
      }

      startYRef.current = e.touches[0].clientY;
      startTimeRef.current = Date.now();
      activeDragRef.current = true;
      lastOffsetRef.current = 0;
      setIsDragging(true);
    },
    [maxViewportWidth, scrollContainerRef]
  );

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!activeDragRef.current || startYRef.current === null || e.touches.length !== 1) return;

    const deltaY = e.touches[0].clientY - startYRef.current;

    if (deltaY < 0) {
      // Rubber-band resistance when pulling upward past the top edge (capped at ~-28px)
      const dampedUp = -Math.min(28, Math.pow(Math.abs(deltaY), 0.72) * 1.35);
      lastOffsetRef.current = dampedUp;
      setDragOffsetY(dampedUp);
    } else {
      lastOffsetRef.current = deltaY;
      setDragOffsetY(deltaY);
    }
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (!activeDragRef.current) return;
    activeDragRef.current = false;

    const finalOffset = lastOffsetRef.current;
    const elapsedMs = Math.max(1, Date.now() - startTimeRef.current);
    const velocity = finalOffset / elapsedMs; // px per ms

    setIsDragging(false);
    startYRef.current = null;

    if (finalOffset >= dismissThreshold || (finalOffset > 45 && velocity > 0.55)) {
      lastOffsetRef.current = 0;
      setDragOffsetY(0);
      onClose();
    } else {
      lastOffsetRef.current = 0;
      setDragOffsetY(0);
    }
  }, [dismissThreshold, onClose]);

  const sheetTransformStyle: React.CSSProperties =
    dragOffsetY !== 0 || isDragging
      ? {
          transform: `translateY(${dragOffsetY}px)`,
          transition: isDragging
            ? 'none'
            : 'transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)',
        }
      : {
          transition: 'transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)',
        };

  const backdropOpacityMultiplier =
    dragOffsetY > 0 ? Math.max(0.55, 1 - dragOffsetY / 380) : 1;

  return {
    dragOffsetY,
    isDragging,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    sheetTransformStyle,
    backdropOpacityMultiplier,
  };
}
