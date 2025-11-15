import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';

// Inline SVG Icon for close button (X)
const XIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 6L6 18" />
    <path d="M6 6L18 18" />
  </svg>
);

// Inline SVG Icon for success (Check)
const CheckIcon = (props) => (
  <svg {...props} className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
);

// Inline SVG Icon for failure (X Mark)
const AlertIcon = (props) => (
  <svg {...props} className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
);

const ToastContext = createContext(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

// Component to display a single toast
const Toast = ({ message, isSuccess, onClose }) => {
  const bgColor = isSuccess ? 'bg-green-600' : 'bg-red-600';
  const icon = isSuccess ? <CheckIcon /> : <AlertIcon />;

  return (
    <div className={`fixed bottom-5 right-5 z-50 p-4 text-white rounded-lg shadow-xl flex items-center transition-all duration-300 transform ${bgColor}`}>
      {icon}
      <span className="font-medium">{message}</span>
      <button onClick={onClose} className="ml-4 text-white opacity-75 hover:opacity-100 transition-opacity">
        <XIcon className="w-4 h-4" />
      </button>
    </div>
  );
};

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, isSuccess = true) => {
    setToast({ message, isSuccess, id: Date.now() });

    // Automatically hide after 5 seconds
    const timeout = setTimeout(() => {
      setToast(null);
    }, 5000);

    return () => clearTimeout(timeout); // Cleanup function
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast && (
        <Toast
          message={toast.message}
          isSuccess={toast.isSuccess}
          onClose={() => setToast(null)}
          key={toast.id}
        />
      )}
    </ToastContext.Provider>
  );
};

export default ToastProvider;