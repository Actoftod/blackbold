import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import { AppStep, Team, League, SwapState } from './types';
import { TEAMS, LEAGUES } from './constants';
import { GeminiService } from './services/geminiService';
import { StorageService } from './services/storageService';

// --- Sub-Components ---

const Nav = ({ onReset }: { onReset: () => void }) => (
  <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10 px-4 py-2 md:px-12 md:py-6 flex items-center justify-between safe-top">
    <div className="flex items-center cursor-pointer clickable" onClick={onReset}>
      <img 
        src="https://storage.googleapis.com/jerseyswap/logos/logo.png" 
        className="h-7 md:h-12 w-auto object-contain drop-shadow-lg" 
        alt="JerseySwap Pro Logo" 
      />
    </div>
    <button 
      onClick={onReset} 
      className="bg-white text-black text-[10px] md:text-xs font-oswald px-4 md:px-8 py-2 md:py-3 rounded-full uppercase tracking-wider active:bg-[#00ff00] transition-colors"
      aria-label="Reset App"
    >
      RESET
    </button>
  </nav>
);

const LeagueTicker = () => {
  const items = useMemo(() => [...LEAGUES, ...LEAGUES, ...LEAGUES], []);
  
  return (
    <div className="w-full overflow-hidden py-10 relative">
      <div className="absolute inset-y-0 left-0 w-24 md:w-48 bg-gradient-to-r from-[#080808] to-transparent z-10"></div>
      <div className="absolute inset-y-0 right-0 w-24 md:w-48 bg-gradient-to-l from-[#080808] to-transparent z-10"></div>
      <div className="flex whitespace-nowrap animate-marquee">
        {items.map((league, idx) => (
          <div key={`${league.id}-${idx}`} className="flex items-center gap-6 mx-8 md:mx-16 opacity-20 hover:opacity-100 transition-opacity grayscale hover:grayscale-0">
            <img src={league.logo} alt={league.name} className="h-8 md:h-14 w-auto object-contain" />
            <span className="font-oswald text-sm md:text-xl">{league.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const BackgroundVideo = ({ active }: { active: boolean }) => {
  if (!active) return null;
  
  return (
    <>
      <video 
        autoPlay 
        loop 
        muted 
        playsInline 
        className="video-bg"
      >
        <source src="https://storage.googleapis.com/jerseyswap/uploads/dark_clouds_with_lightning.mp4" type="video/mp4" />
        {/* Fallback video if primary is unavailable */}
        <source src="https://cdn.pixabay.com/video/2021/08/04/83911-584742749_large.mp4" type="video/mp4" />
      </video>
      <div className="video-overlay" />
    </>
  );
};

const Footer = () => (
  <footer className="py-8 px-4 md:px-12 border-t border-white/5 flex flex-col md:flex-row items-center justify-between text-[9px] md:text-[11px] text-zinc-600 uppercase tracking-[0.2em] font-bold gap-6">
    <div className="flex gap-8">
      <span className="opacity-40 tracking-normal font-oswald italic">© 2025 JS PRO</span>
      <a href="#" className="hover:text-white transition-colors py-2 font-oswald italic">Privacy</a>
      <a href="#" className="hover:text-white transition-colors py-2 font-oswald italic">Terms</a>
    </div>
    <div className="flex items-center gap-4">
      <div className="flex gap-1.5">
        <div className="w-1.5 h-1.5 bg-[#00ff00] rounded-full animate-pulse"></div>
        <div className="w-1.5 h-1.5 bg-[#00ff00] rounded-full animate-pulse [animation-delay:200ms]"></div>
      </div>
      <span className="opacity-60 font-oswald italic tracking-wider">NEURAL LINK ACTIVE</span>
    </div>
  </footer>
);

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>('landing');
  const [state, setState] = useState<SwapState>({ 
    image: null, 
    league: null, 
    team: null, 
    number: '23',
    removeBackground: false 
  });
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const geminiService = useRef(new GeminiService());
  const storageService = useRef(new StorageService());

  const reset = useCallback(() => {
    stopCamera();
    setStep('landing');
    setState({ image: null, league: null, team: null, number: '23', removeBackground: false });
    setResultImage(null);
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsLoading(true);
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        await storageService.current.uploadAsset(base64, 'UPLOADS', file.name);
        setState(prev => ({ ...prev, image: base64 }));
        setStep('league-select');
        setIsLoading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    setIsCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
      console.error("Camera error:", err);
      setIsCameraOpen(false);
      alert("Camera access denied.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraOpen(false);
  };

  const capturePhoto = async () => {
    if (videoRef.current && canvasRef.current) {
      setIsLoading(true);
      const canvas = canvasRef.current;
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      await storageService.current.uploadAsset(dataUrl, 'UPLOADS', `cap_${Date.now()}.jpg`);
      setState(prev => ({ ...prev, image: dataUrl }));
      stopCamera();
      setStep('league-select');
      setIsLoading(false);
    }
  };

  const downloadResult = useCallback(() => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `jerseyswap_${state.team?.id || 'pro'}_${state.number}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [resultImage, state.team, state.number]);

  const handleSwap = async () => {
    if (!state.image || !state.team) return;
    setIsLoading(true);
    setStep('processing');
    try {
      const result = await geminiService.current.performJerseySwap(
        state.image, 
        state.team.name, 
        state.number, 
        state.removeBackground
      );
      setResultImage(result);
      setStep('result');
    } catch (error) {
      alert("Generation failed.");
      setStep('customize');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTeams = TEAMS.filter(t => t.leagueId === state.league?.id);

  return (
    <div className="min-h-screen flex flex-col bg-[#080808] relative text-white">
      {/* Visual Ambiance - Lightning Cloud Video applied to landing and processing */}
      <BackgroundVideo active={step === 'landing' || step === 'processing'} />
      
      {/* Decorative Blur for secondary steps */}
      {(step !== 'landing' && step !== 'processing') && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute -top-1/4 -left-1/4 w-[150vw] h-[150vw] bg-[#00ff00]/[0.03] blur-[120px] rounded-full"></div>
        </div>
      )}

      <Nav onReset={reset} />

      <main className="flex-1 z-10 pt-20 md:pt-40 pb-12 px-4 md:px-12 flex flex-col items-center overflow-x-hidden">
        {step === 'landing' && (
          <div className="max-w-6xl w-full text-center space-y-16 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="space-y-4">
              <h1 className="font-oswald text-responsive-huge leading-[0.85] tracking-tighter">
                <span className="text-[#00ff00] drop-shadow-[0_0_45px_rgba(0,255,0,0.7)]">REMIX</span> <br /> THE GAME
              </h1>
              <p className="text-zinc-300 text-lg md:text-2xl font-oswald max-w-2xl mx-auto px-4 italic tracking-tighter opacity-80 uppercase">
                Elevate athletic legacy. Transform identity with surgical AI precision.
              </p>
            </div>
            
            <div className="pt-4 flex flex-col items-center gap-16">
              <button 
                onClick={() => setStep('upload')}
                className="w-full md:w-auto px-12 md:px-28 py-6 md:py-10 bg-white text-black font-oswald text-2xl md:text-5xl tracking-tighter shadow-[0_0_60px_rgba(255,255,255,0.25)] active:bg-[#00ff00] active:shadow-[0_0_60px_rgba(0,255,0,0.6)] rounded-3xl md:rounded-[3rem] flex items-center justify-center mx-auto transition-all"
              >
                START SWAP
              </button>
              
              <div className="w-full mt-4">
                <p className="text-[10px] font-oswald tracking-[0.4em] text-zinc-500 uppercase italic mb-6 opacity-70">DIVISIONS SYNCHRONIZED</p>
                <LeagueTicker />
              </div>
            </div>
          </div>
        )}

        {step === 'upload' && (
          <div className="w-full max-w-4xl animate-in fade-in zoom-in-95 duration-500 flex flex-col items-center">
            {!isCameraOpen ? (
              <div className="flex flex-col items-center space-y-8 w-full">
                <div className="text-center px-4">
                  <h2 className="font-oswald text-5xl md:text-8xl">SOURCE</h2>
                  <p className="text-[#00ff00] font-oswald tracking-[0.3em] text-xs uppercase opacity-60 mt-4 italic">IDENTIFY ASSET</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full px-4">
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-square sm:aspect-video rounded-[2.5rem] border-2 border-dashed border-zinc-800 flex flex-col items-center justify-center gap-4 active:border-[#00ff00] active:bg-[#00ff00]/5 p-6 hover:border-zinc-500 transition-colors"
                  >
                    <svg className="w-10 h-10 text-[#00ff00]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1M16 8l-4-4m0 0L8 8m4-4v12"></path></svg>
                    <span className="text-lg md:text-2xl font-oswald text-zinc-500 italic">GALLERY</span>
                  </button>
                  <button 
                    onClick={startCamera}
                    className="aspect-square sm:aspect-video rounded-[2.5rem] border-2 border-zinc-800 flex flex-col items-center justify-center gap-4 active:border-[#00ff00] active:bg-[#00ff00]/5 p-6 hover:border-zinc-500 transition-colors"
                  >
                    <svg className="w-10 h-10 text-[#00ff00]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812-1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path></svg>
                    <span className="text-lg md:text-2xl font-oswald text-zinc-500 italic">CAMERA</span>
                  </button>
                </div>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
              </div>
            ) : (
              <div className="w-full max-w-lg mx-auto flex flex-col gap-6 px-4">
                <div className="relative w-full aspect-[3/4] rounded-[3rem] overflow-hidden glass border-2 border-white/10 shadow-2xl">
                  <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                  <canvas ref={canvasRef} className="hidden" />
                  <div className="absolute inset-x-0 bottom-8 flex justify-center gap-4 px-8 z-20">
                    <button onClick={stopCamera} className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-black/60 flex items-center justify-center border border-white/10 active:bg-red-950">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                    <button onClick={capturePhoto} className="flex-1 h-14 md:h-16 rounded-full bg-[#00ff00] flex items-center justify-center shadow-xl active:scale-95 transition-transform">
                      <div className="w-8 h-8 rounded-full border-4 border-black"></div>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 'league-select' && (
          <div className="w-full max-w-6xl space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-600">
             <div className="text-center px-4">
               <h2 className="font-oswald text-6xl md:text-9xl leading-none italic">LEAGUES</h2>
               <p className="text-[#00ff00] font-oswald tracking-[0.4em] text-[10px] md:text-sm uppercase opacity-50 mt-6 italic">ARENA SELECTION</p>
             </div>
             <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 px-4">
                {LEAGUES.map((league) => (
                  <button
                    key={league.id}
                    onClick={() => { setState(prev => ({ ...prev, league, team: null })); setStep('customize'); }}
                    className="group aspect-square rounded-[2.5rem] glass flex flex-col items-center justify-center gap-6 active:border-[#00ff00] active:bg-[#00ff00]/10 p-6 relative overflow-hidden transition-all hover:scale-[1.02]"
                  >
                    <img src={league.logo} loading="lazy" className="h-16 md:h-24 w-auto object-contain drop-shadow-md" alt={league.name} />
                    <p className="font-oswald text-lg md:text-2xl text-white italic tracking-tighter">{league.name}</p>
                  </button>
                ))}
             </div>
          </div>
        )}

        {step === 'customize' && state.image && (
          <div className="w-full max-w-7xl flex flex-col lg:flex-row gap-12 lg:gap-16 items-start animate-in fade-in duration-700 pb-24">
            {/* Preview Block */}
            <div className="w-full lg:w-[320px] xl:w-[420px] px-4">
              <div className="lg:sticky lg:top-36 w-full space-y-6">
                <div className="rounded-[2.5rem] md:rounded-[3.5rem] overflow-hidden glass aspect-[4/5] relative border border-white/10 shadow-2xl group">
                  <img src={state.image} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Source Asset" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  <div className="absolute bottom-8 left-8 flex items-center gap-3">
                    <div className="w-3 h-3 bg-[#00ff00] rounded-full shadow-[0_0_15px_#00ff00]"></div>
                    <span className="font-oswald text-xl italic text-white uppercase drop-shadow-lg tracking-tighter">SYNCHRONIZED</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Customization Grid */}
            <div className="flex-1 space-y-16 md:space-y-24 w-full px-4">
              {/* Roster Section - Refined Team selection */}
              <section className="space-y-10">
                <div className="border-b border-white/10 pb-6 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                  <div className="text-left">
                    <h2 className="font-oswald text-5xl md:text-8xl leading-none italic">ROSTER</h2>
                    <p className="text-zinc-600 font-oswald tracking-[0.4em] uppercase text-[10px] mt-4 italic">ASSIGN UNIFORM</p>
                  </div>
                  <div className="px-6 py-2 bg-zinc-900/60 rounded-full border border-white/5">
                     <span className="text-[#00ff00] font-oswald text-[10px] uppercase italic tracking-tighter">{state.league?.name}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredTeams.map((team) => (
                    <button
                      key={team.id}
                      onClick={() => setState(prev => ({ ...prev, team }))}
                      className={`relative aspect-[1/1.2] flex flex-col items-center justify-between p-6 md:p-8 rounded-[2.5rem] border-2 transition-all duration-500 group overflow-hidden ${
                        state.team?.id === team.id 
                        ? 'border-[#00ff00] bg-[#00ff00]/5 shadow-[0_0_40px_rgba(0,255,0,0.15)] scale-105' 
                        : 'border-white/5 bg-zinc-900/10 active:bg-zinc-900/40 hover:border-white/20 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(255,255,255,0.05)]'
                      }`}
                    >
                      {/* Logo Container - Distinct and Pop Out */}
                      <div className="flex-1 flex items-center justify-center w-full min-h-[100px] relative">
                        <img 
                          src={team.logo} 
                          loading="lazy"
                          className={`h-24 w-24 md:h-32 md:w-32 object-contain transition-all duration-700 ease-out ${
                            state.team?.id === team.id 
                            ? 'scale-110 drop-shadow-[0_0_20px_rgba(0,255,0,0.4)]' 
                            : 'grayscale opacity-30 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-110'
                          }`} 
                          alt={team.name} 
                        />
                        {/* Background subtle glow for logos */}
                        <div className={`absolute inset-0 rounded-full blur-[40px] opacity-10 transition-colors ${state.team?.id === team.id ? 'bg-[#00ff00]' : 'bg-white group-hover:bg-white/20'}`}></div>
                      </div>

                      {/* Team Name Label */}
                      <div className="w-full mt-4 flex flex-col items-center">
                        <span className={`font-oswald text-[11px] md:text-[14px] uppercase italic text-center leading-tight transition-all duration-300 tracking-tighter ${
                          state.team?.id === team.id ? 'text-[#00ff00] scale-105' : 'text-zinc-600 group-hover:text-zinc-300'
                        }`}>
                          {team.name}
                        </span>
                        <div className={`h-1 w-8 rounded-full mt-2 transition-all duration-500 ${state.team?.id === team.id ? 'bg-[#00ff00] w-12' : 'bg-transparent'}`}></div>
                      </div>

                      {/* Selected Indicator Checkmark */}
                      {state.team?.id === team.id && (
                        <div className="absolute top-4 right-4 w-7 h-7 bg-[#00ff00] rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(0,255,0,0.6)] animate-in zoom-in spin-in-12 duration-500">
                           <svg className="w-4 h-4 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7"></path></svg>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </section>

              {/* Custom Controls (Number & Env Mode) */}
              <section className="space-y-12">
                <div className="border-b border-white/10 pb-6">
                  <h2 className="font-oswald text-5xl md:text-8xl leading-none italic">IDENTITY</h2>
                  <p className="text-zinc-600 font-oswald tracking-[0.4em] uppercase text-[10px] mt-4 italic">PERSONALIZATION ENGINE</p>
                </div>
                
                <div className="flex flex-col xl:flex-row gap-10">
                  <div className="flex-1 space-y-4">
                    <label className="text-[10px] font-oswald tracking-[0.5em] text-zinc-600 uppercase italic px-4">JERSEY ID</label>
                    <div className="relative group">
                      <input
                        type="number"
                        maxLength={2}
                        value={state.number}
                        onChange={(e) => setState(prev => ({ ...prev, number: e.target.value.slice(0, 2) }))}
                        className="w-full bg-zinc-900/40 border-2 border-zinc-800 rounded-[2.5rem] px-8 py-10 text-8xl md:text-[11rem] font-oswald italic tracking-tighter focus:border-[#00ff00] outline-none transition-all text-white text-center"
                        placeholder="00"
                      />
                      {state.number.length > 0 && (
                        <div className="absolute -top-4 -right-4 w-12 h-12 bg-[#00ff00] rounded-full flex items-center justify-center shadow-[0_0_25px_rgba(0,255,0,0.5)] animate-in zoom-in duration-300">
                           <svg className="w-6 h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7"></path></svg>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="xl:w-2/5 space-y-4">
                    <label className="text-[10px] font-oswald tracking-[0.5em] text-zinc-600 uppercase italic px-4">ENV MODE</label>
                    <div className="grid grid-cols-2 xl:grid-cols-1 gap-4">
                      <button
                        onClick={() => setState(prev => ({ ...prev, removeBackground: false }))}
                        className={`group relative flex flex-col justify-between p-8 rounded-[2rem] border transition-all duration-300 ${
                          !state.removeBackground 
                          ? 'border-[#00ff00] bg-[#00ff00]/10 shadow-lg' 
                          : 'border-white/5 bg-zinc-900/30 active:bg-zinc-900/50'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-4">
                          <span className={`font-oswald text-2xl md:text-3xl italic tracking-tighter ${!state.removeBackground ? 'text-[#00ff00]' : 'text-zinc-600'}`}>MATCH</span>
                          {!state.removeBackground && (
                            <div className="w-8 h-8 bg-[#00ff00] rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(0,255,0,0.4)] animate-in zoom-in duration-300">
                               <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7"></path></svg>
                            </div>
                          )}
                        </div>
                        <p className={`font-oswald text-[10px] uppercase tracking-tighter leading-tight text-left italic ${!state.removeBackground ? 'text-white/80' : 'text-zinc-800'}`}>
                          SYNCHRONIZE LIGHTING WITH SOURCE STADIUM
                        </p>
                      </button>

                      <button
                        onClick={() => setState(prev => ({ ...prev, removeBackground: true }))}
                        className={`group relative flex flex-col justify-between p-8 rounded-[2rem] border transition-all duration-300 ${
                          state.removeBackground 
                          ? 'border-[#00ff00] bg-[#00ff00]/10 shadow-lg' 
                          : 'border-white/5 bg-zinc-900/30 active:bg-zinc-900/50'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-4">
                          <span className={`font-oswald text-2xl md:text-3xl italic tracking-tighter ${state.removeBackground ? 'text-[#00ff00]' : 'text-zinc-600'}`}>REMOVE</span>
                          {state.removeBackground && (
                            <div className="w-8 h-8 bg-[#00ff00] rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(0,255,0,0.4)] animate-in zoom-in duration-300">
                               <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7"></path></svg>
                            </div>
                          )}
                        </div>
                        <p className={`font-oswald text-[10px] uppercase tracking-tighter leading-tight text-left italic ${state.removeBackground ? 'text-white/80' : 'text-zinc-800'}`}>
                          EXTRACT PLAYER TO STUDIO CLEAN-PLATE
                        </p>
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              <div className="pt-10">
                <button
                  disabled={!state.team || isLoading}
                  onClick={handleSwap}
                  className={`w-full py-10 md:py-14 rounded-[3rem] font-oswald text-4xl md:text-7xl italic tracking-tighter transition-all flex items-center justify-center gap-6 ${
                    state.team && !isLoading 
                    ? 'bg-[#00ff00] text-black shadow-[0_0_80px_rgba(0,255,0,0.5)] active:scale-[0.97]' 
                    : 'bg-zinc-900 text-zinc-700 opacity-50 cursor-not-allowed'
                  }`}
                >
                  {isLoading ? 'GENERATING...' : 'REMIX GAME'}
                </button>
                <div className="flex items-center justify-center gap-6 mt-10 opacity-30">
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-zinc-800"></div>
                  <p className="text-zinc-500 font-oswald text-[10px] uppercase tracking-[0.4em] italic">NEURAL ASSET PIPELINE 2.5</p>
                  <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-zinc-800"></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 'processing' && (
          <div className="flex flex-col items-center justify-center min-h-[70vh] w-full text-center px-4">
            <div className="relative w-full max-sm aspect-[4/5] rounded-[3rem] md:rounded-[4.5rem] overflow-hidden glass shadow-[0_0_120px_rgba(0,255,0,0.25)] border border-white/20">
              <div className="scan-line"></div>
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-12 px-8">
                <div className="relative">
                   <div className="w-24 h-24 border-[8px] border-[#00ff00] border-t-transparent rounded-full animate-spin"></div>
                   <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-3 h-3 bg-[#00ff00] rounded-full animate-ping"></div>
                   </div>
                </div>
                <div className="space-y-6">
                  <p className="font-oswald text-4xl md:text-6xl tracking-tighter text-[#00ff00] italic drop-shadow-[0_0_20px_#00ff00]">SYNTHESIZING</p>
                  <p className="text-white font-oswald text-[10px] uppercase tracking-[0.5em] animate-pulse italic opacity-80">MAPPING DYNAMIC GEOMETRY</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 'result' && resultImage && (
          <div className="w-full max-w-6xl flex flex-col items-center animate-in fade-in zoom-in-95 duration-1000 px-4 pb-20">
             <div className="mb-12 md:mb-20 text-center space-y-6">
                <h2 className="font-oswald text-7xl md:text-[12rem] leading-none italic tracking-tighter">GENESIS</h2>
                <div className="px-10 py-3 bg-[#00ff00] text-black inline-block rounded-full font-oswald tracking-tighter text-sm md:text-xl italic uppercase shadow-xl">ASSET SYNC COMPLETE</div>
             </div>

             <div className="w-full max-w-lg group relative">
                <div className="rounded-[3rem] md:rounded-[5rem] overflow-hidden border-2 border-[#00ff00]/20 shadow-2xl aspect-[4/5] relative glass">
                  <img src={resultImage} className="w-full h-full object-cover" alt="Jersey Swap Final" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end justify-center p-12 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={downloadResult}
                      className="w-full bg-white text-black font-oswald py-5 rounded-2xl text-2xl tracking-tighter italic active:bg-[#00ff00] transition-colors shadow-2xl"
                    >
                      DOWNLOAD
                    </button>
                  </div>
                </div>
             </div>

             <div className="mt-16 flex flex-col sm:flex-row gap-6 w-full sm:w-auto">
                <button onClick={() => setStep('customize')} className="w-full sm:w-auto px-12 py-5 border border-white/10 text-zinc-500 font-oswald text-xl tracking-tighter hover:text-white rounded-2xl active:bg-white/5 italic">MODIFY</button>
                <button onClick={downloadResult} className="w-full sm:w-auto px-12 py-5 bg-white text-black font-oswald text-xl tracking-tighter hover:bg-[#00ff00] rounded-2xl shadow-xl italic">SAVE ASSET</button>
                <button onClick={reset} className="w-full sm:w-auto px-12 py-5 border border-zinc-900 text-zinc-700 font-oswald text-xl tracking-tighter hover:text-[#00ff00] rounded-2xl active:bg-[#00ff00]/5 italic uppercase">NEW ERA</button>
             </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default App;