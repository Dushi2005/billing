
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Bill from './components/Bill';
import QRCodeReader from './components/QRCodeReader';
import BillHistory from './components/BillHistory';
import type { BillData, HistoryItem } from './types';

const App: React.FC = () => {
  const [view, setView] = useState<'scanner' | 'biller'>('scanner');
  const [jsonInput, setJsonInput] = useState<string>('');
  const [scannedJsonData, setScannedJsonData] = useState<string | null>(null);
  const [billData, setBillData] = useState<BillData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Load history from localStorage on initial render
  useEffect(() => {
    try {
        const savedHistory = localStorage.getItem('billHistory');
        if (savedHistory) {
            setHistory(JSON.parse(savedHistory));
        }
    } catch (e) {
        console.error("Failed to parse history from localStorage", e);
    }
  }, []);

  // Update localStorage when history changes
  useEffect(() => {
    localStorage.setItem('billHistory', JSON.stringify(history));
  }, [history]);

  // Helper function to safely parse and sanitize JSON, converting numeric strings to numbers.
  const parseAndSanitizeBillData = (jsonString: string): BillData => {
    const parsed = JSON.parse(jsonString);

    // Basic structure validation
    if (!parsed.customerName || !parsed.shopName || !Array.isArray(parsed.items) || parsed.grandTotal === undefined) {
      throw new Error("Missing required fields in JSON data.");
    }
    
    const sanitizedData: BillData = {
      ...parsed,
      grandTotal: Number(parsed.grandTotal),
      items: parsed.items.map((item: any) => ({
        ...item,
        qty: Number(item.qty),
        total: Number(item.total),
      })),
    };
    
    // Check if conversion resulted in NaN (Not a Number)
    if (isNaN(sanitizedData.grandTotal) || sanitizedData.items.some(item => isNaN(item.qty) || isNaN(item.total))) {
      throw new Error("Invalid number format for grandTotal, qty, or total in JSON data.");
    }

    return sanitizedData;
  };

  const handleScannedDataChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setScannedJsonData(e.target.value);
  };

  const handleScanSuccess = (decodedText: string) => {
    setScannedJsonData(decodedText);
    setError(null);
  };
  
  const handleScanError = (errorMessage: string) => {
    setError(errorMessage);
  };
  
  const handleConvertToBill = () => {
    if (scannedJsonData === null) return;
    try {
      const parsedData = parseAndSanitizeBillData(scannedJsonData);
      
      setBillData(parsedData);
      // Update text area with sanitized, pretty-printed JSON
      setJsonInput(JSON.stringify(parsedData, null, 2));
      setError(null);
      
      setView('biller');
      
      setHistory(prevHistory => {
          const newHistoryItem: HistoryItem = {
              id: new Date().toISOString(),
              customerName: parsedData.customerName,
              date: parsedData.date,
              grandTotal: parsedData.grandTotal,
          };
          const isDuplicate = prevHistory.some(item => 
              item.customerName === newHistoryItem.customerName &&
              item.date === newHistoryItem.date &&
              item.grandTotal === newHistoryItem.grandTotal
          );
          return isDuplicate ? prevHistory : [newHistoryItem, ...prevHistory];
      });

      setScannedJsonData(null); // Clear after successful conversion
    } catch (e: any) {
      const errorMessage = e instanceof SyntaxError ? 'Invalid JSON format in QR code.' : e.message;
      setError(`Conversion failed: ${errorMessage}`);
      setBillData(null);
    }
  };

  const handleRescan = () => {
    setScannedJsonData(null);
    setError(null);
  };

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleScanNew = () => {
    setJsonInput('');
    setBillData(null);
    setError(null);
    setScannedJsonData(null);
    setView('scanner');
  };
  
  const Header = () => (
    <div className="print:hidden text-center p-4 bg-white shadow-md">
      <h1 className="text-3xl font-bold text-gray-800">Smart Weigh Hub Biller</h1>
    </div>
  );

  const renderScannerView = () => {
    if (scannedJsonData !== null) {
      return (
        <div className="w-full max-w-lg mx-auto bg-white p-8 rounded-xl shadow-2xl flex flex-col items-center text-center">
            <h2 className="text-2xl font-bold text-black mb-4">Scanned Data</h2>
            <p className="text-black mb-4">Review and edit the data from the QR code below, then convert it to a bill.</p>
            <textarea
                value={scannedJsonData}
                onChange={handleScannedDataChange}
                className="w-full h-48 p-3 font-mono text-sm border-2 rounded-lg shadow-inner bg-gray-50 resize-none focus:outline-none border-gray-300 text-black"
            />
            <div className="w-full mt-6 space-y-3">
                <button
                    onClick={handleConvertToBill}
                    className="w-full flex items-center justify-center px-6 py-3 bg-white text-black border-2 border-indigo-600 font-semibold rounded-lg shadow-md hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-opacity-75 transition-colors"
                >
                    Convert to Bill
                </button>
                <button
                    onClick={handleRescan}
                    className="w-full flex items-center justify-center px-6 py-2 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
                >
                    Scan Another QR
                </button>
            </div>
        </div>
      );
    }
    return <QRCodeReader onScanSuccess={handleScanSuccess} onScanError={handleScanError} />;
  }

  if (view === 'scanner') {
    return (
        <div className="min-h-screen bg-gray-100 font-sans flex flex-col items-center justify-center p-4">
            {renderScannerView()}
            {error && <p className="text-red-600 text-center text-sm mt-4 p-2 bg-red-100 rounded-md">{error}</p>}
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      <Header />
      
      <main className="container mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="print:hidden flex flex-col">
          <div className="flex justify-between items-center mb-2">
            <label htmlFor="json-input" className="text-lg font-semibold text-black">
              Bill Data (JSON)
            </label>
             <button
                onClick={handleScanNew}
                className="px-4 py-1 bg-white text-black text-sm font-semibold border-2 border-gray-600 rounded-lg shadow-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-opacity-75 transition-colors"
              >
              Scan New QR
            </button>
          </div>
          <div className="relative flex-grow">
            <textarea
              id="json-input"
              value={jsonInput}
              readOnly
              className="w-full h-full min-h-[400px] p-4 font-mono text-sm border-2 rounded-lg shadow-inner resize-none focus:outline-none focus:ring-2 border-gray-300 focus:ring-blue-400 bg-gray-50 text-black"
              placeholder="Scan a QR code to generate bill data..."
            />
          </div>
           {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
           <BillHistory history={history} onClear={handleClearHistory} />
        </section>

        <section id="bill-preview" className="flex flex-col">
          <div className="flex justify-between items-center mb-2 print:hidden">
            <h2 className="text-lg font-semibold text-black">
              Live Preview
            </h2>
            <button
                onClick={handlePrint}
                disabled={!billData}
                className="px-6 py-2 bg-white text-black border-2 border-blue-600 font-semibold rounded-lg shadow-md hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-75 disabled:bg-gray-200 disabled:text-gray-400 disabled:border-gray-300 disabled:cursor-not-allowed transition-colors"
              >
              Print Bill
            </button>
          </div>
          {billData ? (
            <Bill data={billData} />
          ) : (
            <div className="bg-white p-8 rounded-lg shadow-lg flex items-center justify-center h-full border-2 border-dashed">
              <p className="text-gray-500 text-center">
                Waiting for valid JSON data...
              </p>
            </div>
          )}
        </section>
      </main>

      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }
            #bill-preview, #bill-preview * {
              visibility: visible;
            }
            #bill-preview {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              margin: 0;
              padding: 0;
            }
          }
        `}
      </style>
    </div>
  );
};

export default App;