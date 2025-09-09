import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import LanguageSelector from './components/LanguageSelector';
import ResultDisplay from './components/ResultDisplay';
import Loader from './components/Loader';
import ErrorMessage from './components/ErrorMessage';
import ImageToggle from './components/ImageToggle';
import { generateSeoArticle } from './services/geminiService';
import { LanguageOption } from './types';

interface Result {
  article: string;
  imageUrl: string | null;
}

function App() {
  const [inputText, setInputText] = useState<string>('');
  const [language, setLanguage] = useState<LanguageOption>(LanguageOption.English);
  const [includeImage, setIncludeImage] = useState<boolean>(true);
  const [result, setResult] = useState<Result | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!inputText.trim()) {
      setError("Please enter some text to rewrite.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const generationResult = await generateSeoArticle(inputText, language, includeImage);
      setResult(generationResult);
    } catch (e) {
      if (e instanceof Error) {
        if (e.message.includes('429')) {
             setError("You've made too many requests in a short time. Please wait a moment and try again.");
        } else {
            setError(e.message);
        }
      } else {
        setError('An unexpected error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [inputText, language, includeImage]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <Header />
        <main className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="flex flex-col space-y-6">
            <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
              <label htmlFor="input-text" className="block text-lg font-semibold text-teal-400 mb-2">
                Your Original Text
              </label>
              <textarea
                id="input-text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Paste your text here that you want to rewrite..."
                className="w-full h-64 bg-gray-900 border border-gray-700 rounded-md p-4 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition duration-200 resize-none"
              />
            </div>
            
            <LanguageSelector selectedLanguage={language} onLanguageChange={setLanguage} />
            
            <ImageToggle isEnabled={includeImage} onToggle={setIncludeImage} />
            
            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="w-full flex justify-center items-center bg-teal-600 hover:bg-teal-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-300 ease-in-out shadow-md disabled:shadow-none"
            >
              {isLoading ? (
                <>
                  <Loader />
                  Generating...
                </>
              ) : (
                '✨ Generate SEO Friendly Article'
              )}
            </button>
          </div>

          <div className="flex flex-col">
            {error && <ErrorMessage message={error} />}
            {isLoading && (
               <div className="w-full h-full bg-gray-800 rounded-lg shadow-lg flex flex-col items-center justify-center p-6 space-y-4">
                  <Loader />
                  <p className="text-lg text-teal-400">AI is writing, please wait...</p>
                  <p className="text-gray-400 text-sm">This can take a moment, especially with image generation.</p>
              </div>
            )}
            {!isLoading && <ResultDisplay result={result} />}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;