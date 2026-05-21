
import React from 'react';
import type { BillData, BillItem } from '../types';

interface BillProps {
  data: BillData;
}

const Bill: React.FC<BillProps> = ({ data }) => {
  return (
    <div className="bg-white p-6 sm:p-8 rounded-lg shadow-lg font-mono w-full max-w-md mx-auto text-black print:shadow-none print:max-w-none print:p-0 print:m-0">
      <header className="text-center mb-6 border-b-2 border-dashed border-gray-300 pb-4">
        <h1 className="text-3xl font-bold tracking-widest uppercase">{data.shopName}</h1>
        <p className="text-sm text-black">Your Trusted Weighing Partner</p>
      </header>

      <section className="flex justify-between text-sm mb-6">
        <div>
          <p className="font-bold">Bill To:</p>
          <p>{data.customerName}</p>
        </div>
        <div className="text-right">
          <p className="font-bold">Date:</p>
          <p>{data.date}</p>
        </div>
      </section>

      <section className="mb-6">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-dashed border-gray-300">
              <th className="text-left font-bold pb-2 text-black">ITEM</th>
              <th className="text-center font-bold pb-2 text-black">QTY</th>
              <th className="text-right font-bold pb-2 text-black">TOTAL</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((item, index) => (
              <tr key={index} className="border-b border-dotted border-gray-200">
                <td className="py-2 text-black">{item.name}</td>
                <td className="text-center py-2 text-black">{item.qty.toFixed(2)}</td>
                <td className="text-right py-2 text-black">${item.total.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="flex justify-end text-right mb-8">
        <div>
          <div className="flex justify-between items-center text-lg font-bold">
            <span className="mr-4">Grand Total:</span>
            <span>${data.grandTotal.toFixed(2)}</span>
          </div>
        </div>
      </section>

      <footer className="text-center text-xs text-black border-t-2 border-dashed border-gray-300 pt-4">
        <p>Thank you for your purchase!</p>
        <p>Visit us again at {data.shopName}.</p>
      </footer>
    </div>
  );
};

export default Bill;