import React from 'react';

export default function Modal({ message, onClose }) {
  if (!message) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl max-w-sm w-full text-center">
        <p className="text-lg font-semibold mb-4">{message}</p>
        <button
          onClick={onClose}
          className="px-4 py-2 bg-primary-color text-white rounded hover:bg-secondary-color transition-all duration-300"
        >
          OK
        </button>
      </div>
    </div>
  );
}