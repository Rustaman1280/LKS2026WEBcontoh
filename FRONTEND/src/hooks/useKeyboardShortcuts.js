import { useEffect } from 'react';

export const useKeyboardShortcuts = ({
  onAddWallet,
  onAddTransaction,
  onTransfer,
  onEscape,
  isUserLoggedIn,
}) => {
  useEffect(() => {
    if (!isUserLoggedIn) return;

    const handleKeyDown = (e) => {
      const activeEl = document.activeElement;
      const isTyping = activeEl && (
        activeEl.tagName === 'INPUT' ||
        activeEl.tagName === 'TEXTAREA' ||
        activeEl.tagName === 'SELECT' ||
        activeEl.isContentEditable
      );

      // Esc always runs, even when typing
      if (e.key === 'Escape') {
        if (onEscape) {
          e.preventDefault();
          onEscape();
        }
        return;
      }

      // Ignore alt shortcuts if typing
      if (isTyping) return;

      if (e.altKey) {
        const key = e.key.toLowerCase();
        if (key === 'w') {
          if (onAddWallet) {
            e.preventDefault();
            onAddWallet();
          }
        } else if (key === 'n') {
          if (onAddTransaction) {
            e.preventDefault();
            onAddTransaction();
          }
        } else if (key === 't') {
          if (onTransfer) {
            e.preventDefault();
            onTransfer();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onAddWallet, onAddTransaction, onTransfer, onEscape, isUserLoggedIn]);
};
