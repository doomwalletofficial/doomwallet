import React from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center animate-[fadeIn_0.2s_ease-out]">
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-200"
        onClick={onClose}
      />
      <div className="relative bg-slate-900 rounded-xl border border-slate-700 p-8 w-full max-w-md mx-4 shadow-xl animate-[slideUp_0.3s_ease-out]">
        {children}
      </div>
    </div>
  );
};

export default Modal;