import React, { useState, useRef } from 'react';
import { UploadZone } from './components/UploadZone';
import { Button } from './components/Button';
import { HEADSHOT_STYLES } from './constants';
import { generateHeadshot } from './services/geminiService';
import { StyleOption } from './types';

function App() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  // activeImage is the one currently displayed in the main view (could be original or generated)
  const [activeImage, setActiveImage] = useState<string | null>(null);
  // history to allow undo/comparison
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  
  const [selectedStyle, setSelectedStyle] = useState<StyleOption | null>(HEADSHOT_STYLES[0]);
  const [customPrompt, setCustomPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resultSectionRef = useRef<HTMLDivElement>(null);

  const handleImageSelected = (base64: string) => {
    setOriginalImage(base64);
    setActiveImage(base64);
    setGeneratedImages([]);
    setError(null);
  };

  const handleGenerate = async (isCustom: boolean = false) => {
    if (!activeImage) return;

    setIsGenerating(true);
    setError(null);

    try {
      // If we have a generated image selected, we use that as source for "edits".
      // If we are applying a brand new "Style", we typically want to go back to the original source 
      // to avoid artifact compounding, unless the user explicitly wants to edit the result.
      // Strategy:
      // - Style Click: Use ORIGINAL image + Style Prompt.
      // - Custom Edit: Use ACTIVE image + Custom Prompt.
      
      let promptToUse = '';
      let sourceImageToUse = activeImage;

      if (isCustom) {
        if (!customPrompt.trim()) {
          throw new Error("Please enter a prompt to edit the image.");
        }
        promptToUse = customPrompt;
        // Edit mode: Use the currently visible image to refine it
        sourceImageToUse = activeImage; 
      } else {
        if (!selectedStyle) return;
        promptToUse = selectedStyle.prompt;
        // Style mode: Always use original to ensure clean style application
        // unless original is null, which shouldn't happen here.
        sourceImageToUse = originalImage || activeImage;
      }

      const resultBase64 = await generateHeadshot(sourceImageToUse, promptToUse);
      
      setGeneratedImages(prev => [...prev, resultBase64]);
      setActiveImage(resultBase64);
      
      // Auto scroll to result on mobile mostly
      setTimeout(() => {
        resultSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);

    } catch (err: any) {
      setError(err.message || "Failed to generate image. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!activeImage) return;
    const link = document.createElement('a');
    link.href = activeImage;
    link.download = `pro-headshot-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    setOriginalImage(null);
    setActiveImage(null);
    setGeneratedImages([]);
    setCustomPrompt('');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 selection:bg-blue-500/30">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-tr from-blue-600 to-indigo-500 p-2 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              ProHeadshot AI
            </h1>
          </div>
          {originalImage && (
            <Button variant="ghost" onClick={handleReset} className="text-sm">
              Start Over
            </Button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {!originalImage ? (
          /* Hero & Upload State */
          <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-12">
            <div className="text-center space-y-4 max-w-2xl">
              <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white">
                Turn Casual Selfies into <br />
                <span className="text-blue-500">Professional Headshots</span>
              </h2>
              <p className="text-lg text-slate-400">
                Upload a photo, choose a style, and let Gemini AI do the magic. 
                Perfect for LinkedIn, resumes, and portfolios.
              </p>
            </div>
            <div className="w-full max-w-md">
              <UploadZone onImageSelected={handleImageSelected} />
            </div>
            
            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl text-left">
               <div className="bg-slate-800/40 p-6 rounded-xl border border-slate-700/50">
                 <div className="w-10 h-10 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                 </div>
                 <h3 className="font-semibold text-white mb-2">Smart Generation</h3>
                 <p className="text-sm text-slate-400">Uses Gemini 2.5 Flash Image to understand your features and relight them perfectly.</p>
               </div>
               <div className="bg-slate-800/40 p-6 rounded-xl border border-slate-700/50">
                 <div className="w-10 h-10 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                 </div>
                 <h3 className="font-semibold text-white mb-2">Custom Edits</h3>
                 <p className="text-sm text-slate-400">Want a retro filter? Just ask. Use natural language to refine your results.</p>
               </div>
               <div className="bg-slate-800/40 p-6 rounded-xl border border-slate-700/50">
                 <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"></path><line x1="16" y1="8" x2="2" y2="22"></line><line x1="17.5" y1="15" x2="9" y2="15"></line></svg>
                 </div>
                 <h3 className="font-semibold text-white mb-2">Privacy First</h3>
                 <p className="text-sm text-slate-400">Your photos are processed securely and you own the generated results.</p>
               </div>
            </div>
          </div>
        ) : (
          /* Editor State */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left: Controls */}
            <div className="lg:col-span-1 space-y-8 order-2 lg:order-1">
              {/* Style Selection */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  1. Choose Style
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {HEADSHOT_STYLES.map((style) => (
                    <button
                      key={style.id}
                      onClick={() => {
                        setSelectedStyle(style);
                        // Optional: Auto-generate on click or require button press?
                        // Let's require button press for clarity.
                      }}
                      className={`relative p-3 rounded-lg border text-left transition-all ${
                        selectedStyle?.id === style.id
                          ? 'border-blue-500 bg-blue-500/10 ring-1 ring-blue-500'
                          : 'border-slate-700 bg-slate-800 hover:border-slate-500'
                      }`}
                    >
                      <span className="block font-medium text-sm text-white">{style.name}</span>
                      <span className="block text-xs text-slate-400 mt-1 line-clamp-2">{style.description}</span>
                    </button>
                  ))}
                </div>
                
                <Button 
                  onClick={() => handleGenerate(false)} 
                  isLoading={isGenerating}
                  className="w-full"
                  disabled={!selectedStyle}
                  icon={
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10"></path><path d="M2 12h20"></path><path d="M12 2v20"></path></svg>
                  }
                >
                  Generate Headshot
                </Button>
              </div>

              <div className="w-full h-px bg-slate-800"></div>

              {/* Custom Edit */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    2. Edit with AI
                  </h3>
                  <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded">Beta</span>
                </div>
                
                <p className="text-sm text-slate-400">
                  Refine the current image using natural language. e.g. "Add a retro filter" or "Make the lighting warmer".
                </p>
                <div className="relative">
                  <input
                    type="text"
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    placeholder="Describe your edit..."
                    className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 pr-10 placeholder-slate-500"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !isGenerating) handleGenerate(true);
                    }}
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-2">
                    <button 
                       onClick={() => handleGenerate(true)}
                       disabled={isGenerating || !customPrompt.trim()}
                       className="p-1.5 rounded-md hover:bg-slate-700 text-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                    </button>
                  </div>
                </div>
              </div>

              {/* History Thumbnails (Optional refinement) */}
              {generatedImages.length > 0 && (
                 <div className="space-y-2">
                    <h4 className="text-sm font-medium text-slate-400">History</h4>
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-700">
                      {originalImage && (
                        <button 
                          onClick={() => setActiveImage(originalImage)}
                          className={`flex-shrink-0 w-16 h-16 rounded-md overflow-hidden border-2 transition-all ${activeImage === originalImage ? 'border-blue-500' : 'border-transparent opacity-60 hover:opacity-100'}`}
                        >
                          <img src={originalImage} alt="Original" className="w-full h-full object-cover" />
                        </button>
                      )}
                      {generatedImages.map((img, idx) => (
                        <button 
                          key={idx}
                          onClick={() => setActiveImage(img)}
                          className={`flex-shrink-0 w-16 h-16 rounded-md overflow-hidden border-2 transition-all ${activeImage === img ? 'border-blue-500' : 'border-transparent opacity-60 hover:opacity-100'}`}
                        >
                          <img src={img} alt={`Gen ${idx}`} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                 </div>
              )}
            </div>

            {/* Right: Preview Area */}
            <div className="lg:col-span-2 order-1 lg:order-2" ref={resultSectionRef}>
              <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-6 flex flex-col items-center justify-center min-h-[500px] relative overflow-hidden">
                
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #475569 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>

                {activeImage ? (
                  <div className="relative w-full h-full flex flex-col items-center">
                    <div className="relative max-w-full max-h-[600px] rounded-lg overflow-hidden shadow-2xl shadow-black/50">
                      <img 
                        src={activeImage} 
                        alt="Active Preview" 
                        className={`max-w-full max-h-[600px] object-contain transition-opacity duration-500 ${isGenerating ? 'opacity-50 blur-sm scale-[0.99]' : 'opacity-100 scale-100'}`}
                      />
                      {isGenerating && (
                        <div className="absolute inset-0 flex items-center justify-center z-10">
                          <div className="bg-slate-900/80 backdrop-blur px-6 py-4 rounded-xl flex items-center gap-3 border border-slate-700">
                             <svg className="animate-spin h-5 w-5 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                               <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                               <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                             </svg>
                             <span className="text-sm font-medium text-white">Generating magic...</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Toolbar for the active image */}
                    <div className="mt-6 flex gap-3">
                      <Button 
                        variant="secondary" 
                        onClick={() => {
                          const originalPrompt = prompt('Enter a new prompt for this image:', customPrompt || selectedStyle?.prompt);
                          if(originalPrompt) {
                             setCustomPrompt(originalPrompt);
                             handleGenerate(true);
                          }
                        }}
                        disabled={isGenerating}
                        icon={
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                        }
                      >
                        Refine
                      </Button>
                      <Button 
                        onClick={handleDownload}
                        disabled={isGenerating}
                        icon={
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                        }
                      >
                        Download
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-slate-500">
                    <p>Image preview will appear here</p>
                  </div>
                )}

                {error && (
                  <div className="absolute bottom-4 left-4 right-4 bg-red-500/10 border border-red-500/50 text-red-200 p-4 rounded-lg flex items-center justify-between animate-in slide-in-from-bottom-2">
                    <span className="text-sm">{error}</span>
                    <button onClick={() => setError(null)} className="text-red-300 hover:text-white">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
