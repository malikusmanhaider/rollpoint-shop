'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Bottom sheet (mobile) / centered popup (desktop).
 * Styles: Clean Sheet panel with drag handle; on desktop it scales in
 * from 0.95 (animation timing rule 4). Open 280ms ease-in-out,
 * close ~30% faster (rule 3). No bounce (rule 10).
 * Close: backdrop tap, swipe/drag down on the handle, Escape,
 * or the close button rendered by the caller.
 */
export function BottomSheet({ open, onClose, label, children, panelClassName = '' }) {
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  const [dragY, setDragY] = useState(0);
  const dragRef = useRef(null);
  const closeTimer = useRef(null);

  useEffect(() => {
    if (open) {
      clearTimeout(closeTimer.current);
      setMounted(true);
      setClosing(false);
      setDragY(0);
    } else if (mounted) {
      setClosing(true);
      closeTimer.current = setTimeout(() => {
        setMounted(false);
        setClosing(false);
        setDragY(0);
      }, 200);
    }
    return () => clearTimeout(closeTimer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!mounted) return null;

  const onHandlePointerDown = (e) => {
    dragRef.current = { startY: e.clientY, lastY: e.clientY };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onHandlePointerMove = (e) => {
    if (!dragRef.current) return;
    dragRef.current.lastY = e.clientY;
    setDragY(Math.max(0, e.clientY - dragRef.current.startY));
  };
  const onHandlePointerUp = () => {
    if (!dragRef.current) return;
    const dy = dragRef.current.lastY - dragRef.current.startY;
    dragRef.current = null;
    if (dy > 80) onClose();
    else setDragY(0);
  };

  return (
    <div
      className={`kv-sheet-backdrop ${closing ? 'closing' : 'open'}`}
      onClick={onClose}
    >
      <div
        className={`kv-sheet-panel ${panelClassName}`}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        style={dragY ? { transform: `translateY(${dragY}px)`, transition: 'none' } : undefined}
      >
        <div
          className="kv-sheet-handle-wrap"
          onPointerDown={onHandlePointerDown}
          onPointerMove={onHandlePointerMove}
          onPointerUp={onHandlePointerUp}
          onPointerCancel={onHandlePointerUp}
          aria-hidden="true"
        >
          <span className="kv-sheet-handle" />
        </div>
        {children}
      </div>
    </div>
  );
}
