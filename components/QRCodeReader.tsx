
import React, { useEffect, useRef, useState } from 'react';

declare const Html5Qrcode: any;

interface QRCodeReaderProps {
  onScanSuccess: (decodedText: string) => void;
  onScanError: (errorMessage: string) => void;
}

const QRCodeReader: React.FC<QRCodeReaderProps> = ({ onScanSuccess, onScanError }) => {
  const [isScanning, setIsScanning] = useState(false);
  const qrcodeRegionId = "html5qr-code-full-region";
  const html5QrCodeRef = useRef<any>(null);

  useEffect(() => {
    // This effect runs only once on mount. It initializes the scanner instance.
    // It is safe to do this now because the target element is always in the DOM.
    if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode(qrcodeRegionId, {
            verbose: false
        });
    }

    const qrCodeScanner = html5QrCodeRef.current;

    // This cleanup function will be called when the component unmounts.
    return () => {
      if (qrCodeScanner?.isScanning) {
        qrCodeScanner.stop().catch((err: any) => console.error("Failed to stop scanner on unmount", err));
      }
    };
  }, []); // Empty dependency array ensures this effect runs only once.

  const startCameraScan = async () => {
    setIsScanning(true);
    onScanError(''); // Clear previous errors
    const qrCodeScanner = html5QrCodeRef.current;
    
    const config = { fps: 10, qrbox: { width: 250, height: 250 } };
    
    const successCallback = (decodedText: string, decodedResult: any) => {
        // Stop the scanner BEFORE propagating the success event to prevent a race condition
        // where the parent component unmounts this one before the scanner can shut down.
        if (qrCodeScanner?.isScanning) {
            qrCodeScanner.stop()
                .then(() => {
                    setIsScanning(false);
                    onScanSuccess(decodedText);
                })
                .catch((err: any) => {
                    console.error("Failed to stop scanner after success:", err);
                    setIsScanning(false);
                    onScanSuccess(decodedText); // Proceed even if stop fails
                });
        }
    };
    
    try {
        await qrCodeScanner.start(
            { facingMode: "environment" },
            config,
            successCallback,
            (errorMessage: string) => {
                // handle scan error, but we can ignore it for continuous scanning
            });
    } catch (err: any) {
        setIsScanning(false);
        onScanError("Could not start camera. Please grant camera permissions.");
    }
  };

  const stopCameraScan = () => {
      const qrCodeScanner = html5QrCodeRef.current;
      if (qrCodeScanner && qrCodeScanner.isScanning) {
        qrCodeScanner.stop()
            .then(() => setIsScanning(false))
            .catch((err: any) => {
              console.error("Failed to stop scanner", err)
              setIsScanning(false);
            });
      } else {
        setIsScanning(false);
      }
  };

  const CameraIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );

  return (
    <div className="w-full max-w-lg mx-auto bg-white p-8 rounded-xl shadow-2xl flex flex-col items-center text-center">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Generate Bill from QR Code</h1>
      <p className="text-gray-500 mb-8">Scan a QR code containing the bill's JSON data.</p>
      
      {/* The QR Code reader element is now always in the DOM but hidden when not scanning. */}
      {/* This ensures the library can find it on initialization. */}
      <div 
        id={qrcodeRegionId} 
        className="w-full border-2 border-gray-300 rounded-lg overflow-hidden" 
        style={{ display: isScanning ? 'block' : 'none' }}>
      </div>

      {!isScanning ? (
        <div className="w-full">
          <button
            onClick={startCameraScan}
            className="w-full flex items-center justify-center px-6 py-3 bg-white text-black border-2 border-green-600 font-semibold rounded-lg shadow-md hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-opacity-75 transition-colors"
          >
            <CameraIcon />
            Scan with Camera
          </button>
        </div>
      ) : (
        <div className="w-full flex flex-col items-center">
            <button
                onClick={stopCameraScan}
                className="mt-4 px-6 py-2 bg-white text-black border-2 border-red-600 font-semibold rounded-lg shadow-md hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-opacity-75 transition-colors"
            >
                Cancel Scan
            </button>
        </div>
      )}
    </div>
  );
};

export default QRCodeReader;
