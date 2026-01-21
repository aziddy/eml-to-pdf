import { useState } from 'react';
import { FileUpload } from './components/FileUpload';
import { EmailPreview } from './components/EmailPreview';
import { PdfGenerator } from './components/PdfGenerator';
import { useEmlParser } from './hooks/useEmlParser';

function App() {
  const { email, processedHtml, isLoading, error, parseFile, reset } = useEmlParser();
  const [showPdf, setShowPdf] = useState(false);

  const handleFileSelect = async (file: File) => {
    setShowPdf(false);
    await parseFile(file);
  };

  const handleReset = () => {
    setShowPdf(false);
    reset();
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">EML to PDF Converter</h1>
          <p className="text-gray-600">Convert your email files (.eml) to PDF with embedded images</p>
        </header>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            <p className="font-semibold">Error</p>
            <p className="text-sm">{error.message}</p>
          </div>
        )}

        {!email ? (
          <FileUpload onFileSelect={handleFileSelect} isLoading={isLoading} />
        ) : (
          <div className="space-y-6">
            {/* Action Bar */}
            <div className="flex justify-between items-center">
              <button
                onClick={handleReset}
                className="text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
                Upload another file
              </button>

              {!showPdf && (
                <button
                  onClick={() => setShowPdf(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  Generate PDF
                </button>
              )}
            </div>

            {/* Content */}
            {showPdf ? (
              <div className="space-y-4">
                <button
                  onClick={() => setShowPdf(false)}
                  className="text-gray-600 hover:text-gray-800 font-medium flex items-center gap-1"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                  Back to email preview
                </button>
                <PdfGenerator email={email} processedHtml={processedHtml} />
              </div>
            ) : (
              <EmailPreview email={email} processedHtml={processedHtml} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
