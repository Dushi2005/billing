import React from 'react';
import type { HistoryItem } from '../types';

interface BillHistoryProps {
    history: HistoryItem[];
    onClear: () => void;
}

const BillHistory: React.FC<BillHistoryProps> = ({ history, onClear }) => {
  return (
    <div className="print:hidden mt-8">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-lg font-semibold text-gray-700">
          Bill History
        </h2>
        {history.length > 0 && (
            <button 
                onClick={onClear}
                className="text-sm text-red-500 hover:text-red-700 font-semibold"
            >
                Clear History
            </button>
        )}
      </div>
      <div className="bg-white p-4 rounded-lg shadow-md max-h-60 overflow-y-auto">
        {history.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No bills saved yet.</p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {history.map(item => (
              <li key={item.id} className="py-3 flex justify-between items-center text-sm">
                <div>
                    <p className="font-semibold text-gray-800">{item.customerName}</p>
                    <p className="text-gray-500">{item.date}</p>
                </div>
                <p className="font-bold text-gray-900">${item.grandTotal.toFixed(2)}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default BillHistory;
