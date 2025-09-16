import './App.css'
import React, { useState } from 'react';
import axios from 'axios';

// Import the Poppins font from Google Fonts
const FontImport = () => (
  <style>
    {`
      @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap');
    `}
  </style>
);

const Header = ({ setView }) => {
  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-5xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          {/* Logo or App Icon */}
          <div className="flex-shrink-0">
            <svg className="h-8 w-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
            </svg>
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            AI HS Code Finder
          </h1>
        </div>
        <nav className="hidden md:flex items-center space-x-6">
          <button onClick={() => setView('search')} className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">
            Search
          </button>
          <button onClick={() => setView('about')} className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">
            About
          </button>
          <a href="#" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">
            Contact
          </a>
        </nav>
      </div>
    </header>
  );
};

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-400 py-6 px-4">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center text-center md:text-left">
        <div className="mb-4 md:mb-0">
          <p className="text-sm">&copy; {new Date().getFullYear()} AI HS Code Finder. All rights reserved.</p>
        </div>
        <div className="flex space-x-4">
          <a href="#" className="text-xs hover:text-blue-400 transition-colors">
            Privacy Policy
          </a>
          <a href="#" className="text-xs hover:text-blue-400 transition-colors">
            Terms of Service
          </a>
        </div>
      </div>
    </footer>
  );
};

function App() {
  // New state to manage the current view: 'search' or 'about'
  const [view, setView] = useState('search');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchHistory, setSearchHistory] = useState([]);

  const searchHSCodes = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError('');

    try {
      const response = await axios.post('http://localhost:5000/api/search', {
        query: query
      });

      setResults(response.data.results);

      if (response.data.results.length > 0) {
        setSearchHistory(prev => {
          const newHistory = [{ query, results: response.data.results, timestamp: new Date() }, ...prev];
          return newHistory.slice(0, 5);
        });
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      searchHSCodes();
    }
  };

  const getHSCodeLink = (hsCode) => {
    return `https://www.trade-tariff.service.gov.uk/commodities/${hsCode}`;
  };

  return (
    <>
      <FontImport />
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-sky-100 font-[Poppins] antialiased flex flex-col">
        <Header setView={setView} />
        <main className="flex-grow py-8 px-4">
          <div className="max-w-5xl mx-auto">
            {view === 'search' ? (
              <>
                <div className="text-center mb-12">
                  <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
                    AI-Powered HS Code Search
                  </h2>
                  <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                    Find the most relevant Harmonized System (HS) codes for your products with a simple search.
                  </p>
                </div>
                <div className="bg-white rounded-3xl shadow-2xl p-6 mb-10 transition-transform hover:scale-[1.01] duration-300">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1">
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                          </svg>
                        </div>
                        <input
                          type="text"
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          onKeyPress={handleKeyPress}
                          className="block w-full pl-12 pr-4 py-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-sky-200 focus:border-sky-500 transition-colors"
                          placeholder="e.g., men's cotton t-shirt"
                        />
                      </div>
                    </div>
                    <button
                      onClick={searchHSCodes}
                      disabled={loading || !query.trim()}
                      className="px-8 py-4 bg-gradient-to-r from-indigo-500 to-sky-600 hover:from-indigo-600 hover:to-sky-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold rounded-2xl shadow-md transition-all duration-200 flex items-center justify-center space-x-2"
                    >
                      {loading ? (
                        <>
                          <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <span>Searching...</span>
                        </>
                      ) : (
                        <>
                          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                          </svg>
                          <span>Find Codes</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="mt-6">
                    <p className="text-sm text-gray-500 mb-2">Popular searches:</p>
                    <div className="flex flex-wrap gap-2">
                      {["men's cotton t-shirt", "stainless steel kitchen knife", "wireless bluetooth headphones", "organic green tea"].map((example, index) => (
                        <button
                          key={index}
                          onClick={() => setQuery(example)}
                          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm rounded-full transition-colors"
                        >
                          {example}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                {error && (
                  <div className="mb-8 p-6 bg-red-50 border-l-4 border-red-500 rounded-xl flex items-start space-x-3 shadow-md">
                    <svg className="h-6 w-6 text-red-500 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    <div>
                      <h3 className="text-lg font-bold text-red-800">Error</h3>
                      <p className="text-red-700 text-sm">{error}</p>
                    </div>
                  </div>
                )}
                {results.length > 0 && (
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Recommended HS Codes</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {results.map((result, index) => (
                        <div key={index} className="bg-white rounded-2xl shadow-lg p-6 border-t-4 border-indigo-500 hover:shadow-xl transition-shadow duration-300">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="text-xl font-bold text-gray-900">{result.hs_code}</h3>
                              <div className="flex items-center mt-1 space-x-3">
                                <span className="text-sm text-gray-500 font-medium">HS6: {result.hs6}</span>
                                <span className="text-sm text-gray-500 font-medium">HS8: {result.hs8}</span>
                              </div>
                            </div>
                          </div>
                          <p className="text-gray-700 mb-4">{result.description}</p>
                          <a
                            href={getHSCodeLink(result.hs_code)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center text-indigo-600 hover:text-indigo-800 text-sm font-semibold space-x-1"
                          >
                            <span>View official details</span>
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                            </svg>
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {searchHistory.length > 0 && (
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Searches</h2>
                    <div className="space-y-4">
                      {searchHistory.map((search, index) => (
                        <div key={index} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-200 hover:shadow-lg transition-shadow duration-200">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-semibold text-gray-900 mb-1">{search.query}</h3>
                              <p className="text-xs text-gray-500">
                                {new Date(search.timestamp).toLocaleString()}
                              </p>
                            </div>
                            <button
                              onClick={() => {
                                setQuery(search.query);
                                setResults(search.results);
                              }}
                              className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold"
                            >
                              View again
                            </button>
                          </div>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {search.results.slice(0, 3).map((result, idx) => (
                              <span key={idx} className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                                {result.hs_code}
                              </span>
                            ))}
                            {search.results.length > 3 && (
                              <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                                +{search.results.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {!loading && results.length === 0 && searchHistory.length === 0 && (
                  <div className="text-center py-16">
                    <svg className="mx-auto h-16 w-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                    </svg>
                    <h3 className="mt-4 text-xl font-medium text-gray-900">Start Your Search</h3>
                    <p className="mt-1 text-gray-500">Enter a product description to find relevant HS codes.</p>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-white rounded-3xl shadow-2xl p-8 mb-10">
                <h2 className="text-3xl font-extrabold text-gray-900 mb-6">
                  About the AI HS Code Finder
                </h2>
                <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                  The AI HS Code Finder is a powerful tool designed to simplify the complex process of classifying goods for international trade. Using advanced natural language processing and a vast dataset of historical trade data, our system accurately identifies the Harmonized System (HS) codes for your products.
                </p>
                <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                  For trade within the United Kingdom, it's important to know that HS codes are part of a larger 10-digit system officially known as "commodity codes" or "tariff codes." The first six digits of a UK commodity code are the international HS code, while the remaining digits provide additional UK-specific classification. For the most accurate and up-to-date information, the official UK Trade Tariff service on the GOV.UK website is the definitive resource.
                </p>
                <p className="text-lg text-gray-600 leading-relaxed">
                  Whether you are a small business owner navigating global shipping for the first time or a seasoned logistics professional, this tool saves you time and reduces the risk of errors, helping ensure smooth customs clearance and compliance with international regulations.
                </p>
                <button
                  onClick={() => setView('search')}
                  className="mt-8 px-6 py-3 bg-gradient-to-r from-indigo-500 to-sky-600 hover:from-indigo-600 hover:to-sky-700 text-white font-semibold rounded-full shadow-lg transition-all duration-200"
                >
                  Return to Search
                </button>
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}

export default App;