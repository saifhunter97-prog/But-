
import React, { useState, useEffect, useCallback } from 'react';
import { ArtisticStyle, AspectRatio, VideoGenerationParams, GeneratedVideo } from './types';
import { generateVideo } from './services/geminiService';
import { 
  Play, 
  Sparkles, 
  Layers, 
  Maximize, 
  History, 
  Film,
  Loader2,
  AlertCircle,
  Key
} from 'lucide-react';

// Reassuring messages for long loading times
const LOADING_MESSAGES = [
  "Sculpting pixels with imagination...",
  "Directing the neural cameras...",
  "Rendering cinematic dreams...",
  "Consulting the artistic spirits...",
  "Weaving light and motion...",
  "Synchronizing frame-by-frame magic...",
  "Adding the final polish to your masterpiece...",
  "Applying digital paint strokes..."
];

const STYLES: ArtisticStyle[] = [
  'Cinematic Photorealistic',
  'Anime',
  'Cinematic',
  'Surreal',
  'Watercolor',
  'Moebius',
  'Hyper-realistic'
];

const ASPECT_RATIOS: AspectRatio[] = ['16:9', '9:16'];

const App: React.FC = () => {
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [description, setDescription] = useState('');
  const [style, setStyle] = useState<ArtisticStyle>('Cinematic Photorealistic');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);
  const [history, setHistory] = useState<GeneratedVideo[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Check authorization on mount
  useEffect(() => {
    const checkAuth = async () => {
      if (typeof (window as any).aistudio?.hasSelectedApiKey === 'function') {
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        setIsAuthorized(hasKey);
      } else {
        // Fallback or development mode assuming key is in process.env
        setIsAuthorized(true);
      }
    };
    checkAuth();
  }, []);

  // Cycle loading messages
  useEffect(() => {
    let interval: any;
    if (isGenerating) {
      interval = setInterval(() => {
        setLoadingMsgIdx((prev) => (prev + 1) % LOADING_MESSAGES.length);
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [isGenerating]);

  const handleAuth = async () => {
    if (typeof (window as any).aistudio?.openSelectKey === 'function') {
      await (window as any).aistudio.openSelectKey();
      setIsAuthorized(true); // Proceed assuming success per instructions
    }
  };

  const handleGenerate = async () => {
    if (!description.trim()) {
      setError("Please enter a description for your video.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    
    try {
      const videoUrl = await generateVideo({ description, style, aspectRatio });
      
      const newVideo: GeneratedVideo = {
        id: Math.random().toString(36).substr(2, 9),
        url: videoUrl,
        prompt: description,
        style,
        aspectRatio,
        timestamp: Date.now()
      };
      
      setHistory(prev => [newVideo, ...prev]);
    } catch (err: any) {
      if (err.message === "AUTH_REQUIRED") {
        setIsAuthorized(false);
        setError("Your API key session expired. Please re-select your key.");
      } else {
        setError(err.message || "An unexpected error occurred during generation.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  if (isAuthorized === false) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-slate-950">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-6 shadow-2xl">
          <div className="bg-indigo-500/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto">
            <Key className="w-10 h-10 text-indigo-400" />
          </div>
          <h1 className="text-2xl font-bold">API Access Required</h1>
          <p className="text-slate-400">
            To use Veo 3.1 video generation, you must select a valid API key from a paid GCP project.
          </p>
          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            rel="noopener noreferrer"
            className="block text-indigo-400 hover:underline text-sm"
          >
            Learn more about billing
          </a>
          <button
            onClick={handleAuth}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition-all shadow-lg active:scale-95"
          >
            Select API Key
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-12">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Film className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">DreamStream <span className="text-indigo-500">Veo</span></span>
          </div>
          <div className="hidden md:flex items-center space-x-6 text-sm font-medium text-slate-400">
            <a href="#" className="hover:text-white transition-colors">Documentation</a>
            <a href="#" className="hover:text-white transition-colors">Styles Guide</a>
            <button 
              onClick={handleAuth}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-white transition-colors flex items-center space-x-2"
            >
              <Key className="w-4 h-4" />
              <span>Change Key</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 mt-12 grid grid-cols-1 gap-12">
        {/* Input Section */}
        <section className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300 flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  <span>Video Description</span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the scene in detail... e.g. A futuristic cyberpunk city at dusk with neon rain reflecting on wet asphalt..."
                  className="w-full h-40 bg-slate-950 border border-slate-800 rounded-xl p-4 text-slate-200 placeholder:text-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 flex items-center space-x-2">
                    <Layers className="w-4 h-4 text-indigo-400" />
                    <span>Artistic Style</span>
                  </label>
                  <select
                    value={style}
                    onChange={(e) => setStyle(e.target.value as ArtisticStyle)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
                  >
                    {STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 flex items-center space-x-2">
                    <Maximize className="w-4 h-4 text-indigo-400" />
                    <span>Aspect Ratio</span>
                  </label>
                  <select
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
                  >
                    {ASPECT_RATIOS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
              </div>

              <button
                disabled={isGenerating}
                onClick={handleGenerate}
                className={`w-full py-4 rounded-xl font-bold flex items-center justify-center space-x-3 transition-all ${
                  isGenerating 
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 active:scale-95'
                }`}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span>Directing...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-6 h-6 fill-current" />
                    <span>Generate Video</span>
                  </>
                )}
              </button>

              {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start space-x-3 text-red-400 text-sm">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 min-h-[300px] flex items-center justify-center">
              {isGenerating ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center space-y-4">
                  <div className="relative">
                    <div className="w-20 h-20 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                    <Film className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-indigo-400" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-semibold text-indigo-400 text-lg animate-pulse">Generating your video</p>
                    <p className="text-slate-500 text-sm max-w-[200px] mx-auto">
                      {LOADING_MESSAGES[loadingMsgIdx]}
                    </p>
                  </div>
                </div>
              ) : history.length > 0 ? (
                <video
                  src={history[0].url}
                  controls
                  className="w-full h-full object-contain"
                  autoPlay
                  loop
                />
              ) : (
                <div className="text-center p-8 space-y-4">
                  <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mx-auto">
                    <Play className="w-8 h-8 text-slate-700" />
                  </div>
                  <p className="text-slate-500 text-sm max-w-[200px] mx-auto">
                    Configure your dream scene and hit generate to see the magic.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* History Section */}
        {history.length > 1 && (
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold flex items-center space-x-2">
                <History className="w-5 h-5 text-indigo-400" />
                <span>Recent Creations</span>
              </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {history.slice(1).map((vid) => (
                <div key={vid.id} className="group bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden transition-all hover:border-slate-700 shadow-lg">
                  <div className="aspect-video bg-black relative">
                    <video
                      src={vid.url}
                      className="w-full h-full object-cover"
                      muted
                      onMouseEnter={(e) => e.currentTarget.play()}
                      onMouseLeave={(e) => {
                        e.currentTarget.pause();
                        e.currentTarget.currentTime = 0;
                      }}
                    />
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs text-indigo-400 font-bold uppercase tracking-wider">
                      <span>{vid.style}</span>
                      <span>{vid.aspectRatio}</span>
                    </div>
                    <p className="text-sm text-slate-300 line-clamp-2 italic">
                      "{vid.prompt}"
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="max-w-7xl mx-auto px-6 mt-20 border-t border-slate-800 pt-8 text-center text-slate-500 text-sm">
        <p>&copy; 2024 DreamStream AI. Powered by Google Veo 3.1 Model.</p>
      </footer>
    </div>
  );
};

export default App;
