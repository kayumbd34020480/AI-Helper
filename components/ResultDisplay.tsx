import React, { useState, useEffect } from 'react';
import { marked } from 'marked';

interface ResultDisplayProps {
  result: {
    article: string;
    imageUrl: string | null;
  } | null;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ result }) => {
  const [copyText, setCopyText] = useState('Copy');
  const [displayedContent, setDisplayedContent] = useState('');
  
  const article = result?.article || '';
  const imageUrl = result?.imageUrl;

  // Effect for the copy button text reset
  useEffect(() => {
    if (copyText === 'Copied!') {
      const timer = setTimeout(() => setCopyText('Copy'), 2000);
      return () => clearTimeout(timer);
    }
  }, [copyText]);

  // Effect for the typewriter animation
  useEffect(() => {
    if (article) {
      setDisplayedContent(''); // Reset before typing new content
      let index = 0;
      const intervalId = setInterval(() => {
        setDisplayedContent((prev) => prev + article.charAt(index));
        index++;
        if (index === article.length) {
          clearInterval(intervalId);
        }
      }, 20); // Typing speed in milliseconds

      return () => clearInterval(intervalId); // Cleanup interval
    } else {
      setDisplayedContent(''); // Clear if content is empty
    }
  }, [article]);

  const handleCopy = () => {
    if (article) {
      navigator.clipboard.writeText(article); // Copy raw markdown of the article
      setCopyText('Copied!');
    }
  };

  const getMarkdownText = () => {
    const rawMarkup = marked(displayedContent, { gfm: true, breaks: true });
    return { __html: String(rawMarkup) };
  };
  
  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-teal-400">Generated Article</h3>
        <button
          onClick={handleCopy}
          disabled={!article || displayedContent.length < article.length}
          className="bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed text-gray-300 font-semibold py-2 px-4 rounded-md transition duration-200 text-sm"
        >
          {copyText}
        </button>
      </div>
      <div className="w-full h-full bg-gray-900 border border-gray-700 rounded-md p-4 overflow-y-auto flex-grow">
        {!result ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            Your generated SEO-friendly article will appear here.
          </div>
        ) : (
          <div className="prose prose-invert max-w-none prose-p:text-gray-300 prose-headings:text-teal-300 prose-strong:text-gray-100 prose-ul:list-disc prose-li:text-gray-300">
            {imageUrl && (
              <img 
                src={imageUrl} 
                alt="AI-generated for the article" 
                className="w-full rounded-md mb-6"
              />
            )}
            <div dangerouslySetInnerHTML={getMarkdownText()} />
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultDisplay;