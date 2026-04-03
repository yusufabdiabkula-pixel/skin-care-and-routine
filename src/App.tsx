/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { 
  Camera, 
  Upload, 
  ChevronRight, 
  ChevronLeft, 
  Droplets, 
  Sun, 
  Moon, 
  Sparkles, 
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCcw,
  User,
  Mail,
  Lock
} from 'lucide-react';
import { cn } from './lib/utils';
import { AssessmentData, SkincareRoutine, UserProfile, SkinType, SkinConcern, Environment } from './types';
import { analyzeSkin } from './services/geminiService';

// --- Validation Schemas ---

const loginSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

// --- Components ---

const Button = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' }>(
  ({ className, variant = 'primary', ...props }, ref) => {
    const variants = {
      primary: 'bg-brand-coral text-white hover:bg-brand-coral/90 shadow-lg shadow-brand-coral/20',
      secondary: 'bg-brand-mint text-slate-800 hover:bg-brand-mint/80',
      outline: 'border-2 border-brand-coral text-brand-coral hover:bg-brand-coral/10',
    };
    return (
      <button
        ref={ref}
        className={cn(
          'px-6 py-3 rounded-full font-medium transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2',
          variants[variant],
          className
        )}
        {...props}
      />
    );
  }
);

const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn('glass rounded-3xl p-8', className)}>
    {children}
  </div>
);

// --- Main App ---

export default function App() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [assessment, setAssessment] = useState<AssessmentData>({
    skinType: 'Combination',
    concerns: [],
    environment: 'Urban/Polluted',
    waterIntake: '4-6 glasses',
  });
  const [routine, setRoutine] = useState<SkincareRoutine | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);

  // Step 1: Login
  const { register: loginRegister, handleSubmit: handleLoginSubmit, formState: { errors: loginErrors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onLogin = (data: LoginFormValues) => {
    setUser({ username: data.username, email: data.email });
    setStep(2);
  };

  // Step 2: Assessment
  const [assessmentSubStep, setAssessmentSubStep] = useState<1 | 2>(1);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAssessment(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = async () => {
    setIsCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please check permissions.");
      setIsCameraOpen(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setIsCameraOpen(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg');
        setAssessment(prev => ({ ...prev, image: dataUrl }));
        stopCamera();
      }
    }
  };

  const startAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysisProgress(0);
    
    // Simulate progress
    const interval = setInterval(() => {
      setAnalysisProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 10;
      });
    }, 300);

    try {
      const result = await analyzeSkin(assessment);
      setRoutine(result);
      setAnalysisProgress(100);
      setTimeout(() => {
        setStep(3);
        setIsAnalyzing(false);
      }, 500);
    } catch (error) {
      console.error('Analysis failed:', error);
      setIsAnalyzing(false);
      alert('Skin analysis failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      {/* Decorative Background Blobs */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="blob w-96 h-96 bg-brand-mint -top-20 -left-20" />
        <div className="blob w-[500px] h-[500px] bg-brand-yellow top-1/2 -right-20" />
        <div className="blob w-80 h-80 bg-brand-lavender bottom-0 left-1/3" />
        <div className="blob w-64 h-64 bg-brand-purple/20 top-1/4 right-1/4" />
      </div>

      <header className="fixed top-0 w-full p-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-brand-coral rounded-2xl flex items-center justify-center text-white shadow-lg shadow-brand-coral/30">
            <Sparkles size={24} />
          </div>
          <h1 className="text-2xl font-black tracking-tight gradient-text">GlowGuide AI</h1>
        </div>
        {user && (
          <div className="flex items-center gap-3 bg-white/80 backdrop-blur-md px-5 py-2.5 rounded-2xl border border-white/40 shadow-sm">
            <div className="w-8 h-8 bg-brand-mint rounded-full flex items-center justify-center text-slate-700 font-bold text-xs">
              {user.username[0].toUpperCase()}
            </div>
            <span className="text-sm font-bold text-slate-700">{user.username}</span>
          </div>
        )}
      </header>

      <main className="w-full max-w-4xl mt-20">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="login"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center"
            >
              <div className="text-center mb-8">
                <h2 className="text-5xl font-black mb-4 text-slate-900 tracking-tight">
                  Hello, <span className="gradient-text">Beautiful.</span>
                </h2>
                <p className="text-lg text-slate-500 font-medium">Your journey to radiant, healthy skin starts here.</p>
              </div>

              <Card className="w-full max-w-md border-t-4 border-t-brand-coral">
                <form onSubmit={handleLoginSubmit(onLogin)} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-600 ml-1">Username</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-coral" size={18} />
                      <input
                        {...loginRegister('username')}
                        className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-slate-100 focus:border-brand-coral outline-none transition-all bg-slate-50/50"
                        placeholder="SkinEnthusiast"
                      />
                    </div>
                    {loginErrors.username && <p className="text-xs text-red-500 ml-1 font-medium">{loginErrors.username.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-600 ml-1">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-coral" size={18} />
                      <input
                        {...loginRegister('email')}
                        className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-slate-100 focus:border-brand-coral outline-none transition-all bg-slate-50/50"
                        placeholder="hello@example.com"
                      />
                    </div>
                    {loginErrors.email && <p className="text-xs text-red-500 ml-1 font-medium">{loginErrors.email.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-600 ml-1">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-coral" size={18} />
                      <input
                        {...loginRegister('password')}
                        type="password"
                        className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-slate-100 focus:border-brand-coral outline-none transition-all bg-slate-50/50"
                        placeholder="••••••••"
                      />
                    </div>
                    {loginErrors.password && <p className="text-xs text-red-500 ml-1 font-medium">{loginErrors.password.message}</p>}
                  </div>

                  <Button type="submit" className="w-full py-5 text-xl font-bold rounded-2xl">
                    Get Started <ChevronRight size={24} />
                  </Button>
                </form>
              </Card>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="assessment"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="w-full"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-3xl font-bold text-slate-900">Skin Assessment</h2>
                  <p className="text-slate-500">Help us understand your skin better.</p>
                </div>
                <div className="flex gap-2">
                  {[1, 2].map(s => (
                    <div 
                      key={s} 
                      className={cn(
                        "h-2 w-12 rounded-full transition-all duration-500",
                        assessmentSubStep >= s ? "bg-brand-mint" : "bg-slate-200"
                      )} 
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="flex flex-col items-center justify-center min-h-[400px] text-center border-t-4 border-t-brand-blue">
                  <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                    <Camera className="text-brand-blue" /> AI Skin Scan
                  </h3>
                  
                  <div 
                    className={cn(
                      "w-full aspect-square max-w-[280px] rounded-[40px] border-4 border-dashed border-slate-200 flex flex-col items-center justify-center cursor-pointer hover:border-brand-blue hover:bg-brand-blue/5 transition-all overflow-hidden relative group",
                      (assessment.image || isCameraOpen) && "border-none shadow-2xl"
                    )}
                  >
                    {isCameraOpen ? (
                      <div className="relative w-full h-full">
                        <video 
                          ref={videoRef} 
                          autoPlay 
                          playsInline 
                          className="w-full h-full object-cover scale-x-[-1]"
                        />
                        <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4">
                          <button 
                            onClick={(e) => { e.stopPropagation(); capturePhoto(); }}
                            className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-transform border-4 border-brand-blue"
                          >
                            <div className="w-10 h-10 rounded-full bg-brand-blue" />
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); stopCamera(); }}
                            className="w-12 h-12 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                          >
                            <RefreshCcw size={20} />
                          </button>
                        </div>
                      </div>
                    ) : assessment.image ? (
                      <>
                        <img src={assessment.image} alt="Selfie" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                          <button 
                            onClick={(e) => { e.stopPropagation(); startCamera(); }}
                            className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-white hover:bg-white/40 transition-all"
                          >
                            <Camera size={28} />
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                            className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-white hover:bg-white/40 transition-all"
                          >
                            <Upload size={28} />
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center" onClick={() => startCamera()}>
                        <div className="w-20 h-20 bg-brand-yellow/30 rounded-3xl flex items-center justify-center mb-4">
                          <Camera className="text-brand-coral" size={40} />
                        </div>
                        <p className="text-lg font-bold text-slate-700">Smile for the AI!</p>
                        <p className="text-sm text-slate-400 mt-1">Take a photo or upload</p>
                        
                        <div className="mt-8 flex gap-4">
                          <button 
                            onClick={(e) => { e.stopPropagation(); startCamera(); }}
                            className="px-6 py-3 bg-brand-coral text-white rounded-2xl text-sm font-bold shadow-lg shadow-brand-coral/20 hover:scale-105 transition-all"
                          >
                            Use Camera
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                            className="px-6 py-3 bg-white text-slate-500 rounded-2xl text-sm font-bold border-2 border-slate-100 hover:bg-slate-50 transition-all"
                          >
                            Upload
                          </button>
                        </div>
                      </div>
                    )}
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/*" 
                      onChange={handleImageUpload} 
                    />
                    <canvas ref={canvasRef} className="hidden" />
                  </div>

                  <p className="mt-6 text-xs text-slate-400 max-w-[240px]">
                    Your photo is analyzed securely to detect texture, hydration, and concerns.
                  </p>
                </Card>

                {/* Section B: Questionnaire */}
                <Card className="flex flex-col border-t-4 border-t-brand-mint">
                  <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                    <Sparkles className="text-brand-mint" /> Questionnaire
                  </h3>

                  <div className="space-y-6 flex-1">
                    <div className="space-y-3">
                      <label className="text-sm font-bold text-slate-600">1. Skin Type</label>
                      <div className="grid grid-cols-2 gap-2">
                        {['Oily', 'Dry', 'Combination', 'Sensitive'].map(type => (
                          <button
                            key={type}
                            onClick={() => setAssessment(prev => ({ ...prev, skinType: type as SkinType }))}
                            className={cn(
                              "px-4 py-4 rounded-2xl text-sm font-bold border-2 transition-all",
                              assessment.skinType === type 
                                ? "bg-brand-mint text-slate-800 border-brand-mint shadow-lg shadow-brand-mint/20" 
                                : "bg-white text-slate-600 border-slate-100 hover:border-brand-mint/50"
                            )}
                          >
                            {type}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-sm font-bold text-slate-600">2. Primary Concerns</label>
                      <div className="grid grid-cols-2 gap-2">
                        {['Acne', 'Aging', 'Hyperpigmentation', 'Redness'].map(concern => (
                          <button
                            key={concern}
                            onClick={() => {
                              setAssessment(prev => {
                                const concerns = prev.concerns.includes(concern as SkinConcern)
                                  ? prev.concerns.filter(c => c !== concern)
                                  : [...prev.concerns, concern as SkinConcern];
                                return { ...prev, concerns };
                              });
                            }}
                            className={cn(
                              "px-4 py-4 rounded-2xl text-sm font-bold border-2 transition-all",
                              assessment.concerns.includes(concern as SkinConcern)
                                ? "bg-brand-purple text-white border-brand-purple shadow-lg shadow-brand-purple/20" 
                                : "bg-white text-slate-600 border-slate-100 hover:border-brand-purple/50"
                            )}
                          >
                            {concern}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-sm font-bold text-slate-600">3. Environment</label>
                      <select
                        value={assessment.environment}
                        onChange={(e) => setAssessment(prev => ({ ...prev, environment: e.target.value as Environment }))}
                        className="w-full px-4 py-4 rounded-2xl border-2 border-slate-100 focus:border-brand-mint outline-none bg-white text-sm font-bold text-slate-700"
                      >
                        <option value="Humid">Humid</option>
                        <option value="Cold/Dry">Cold/Dry</option>
                        <option value="Urban/Polluted">Urban/Polluted</option>
                      </select>
                    </div>

                    <div className="space-y-3">
                      <label className="text-sm font-bold text-slate-600">4. Daily Water Intake</label>
                      <div className="flex gap-2">
                        {['< 4', '4-6', '8+'].map(val => (
                          <button
                            key={val}
                            onClick={() => setAssessment(prev => ({ ...prev, waterIntake: `${val} glasses` }))}
                            className={cn(
                              "flex-1 px-4 py-4 rounded-2xl text-sm font-bold border-2 transition-all",
                              assessment.waterIntake.startsWith(val)
                                ? "bg-brand-blue text-white border-brand-blue shadow-lg shadow-brand-blue/20" 
                                : "bg-white text-slate-600 border-slate-100 hover:border-brand-blue/50"
                            )}
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <Button 
                    onClick={startAnalysis}
                    disabled={isAnalyzing}
                    className="mt-8 w-full py-5 text-xl font-bold rounded-2xl"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="animate-spin" /> Analyzing...
                      </>
                    ) : (
                      <>
                        Reveal My Routine <ChevronRight size={24} />
                      </>
                    )}
                  </Button>
                </Card>
              </div>

              {/* Analysis Overlay */}
              <AnimatePresence>
                {isAnalyzing && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 bg-white/90 backdrop-blur-2xl flex flex-col items-center justify-center p-8"
                  >
                    <div className="w-full max-w-md text-center space-y-8">
                      <div className="relative w-32 h-32 mx-auto">
                        <motion.div 
                          animate={{ rotate: 360 }}
                          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                          className="absolute inset-0 border-4 border-brand-coral/20 border-t-brand-coral rounded-full"
                        />
                        <div className="absolute inset-4 bg-brand-coral/10 rounded-full flex items-center justify-center">
                          <Sparkles className="text-brand-coral" size={40} />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <h3 className="text-3xl font-black text-slate-900 tracking-tight">Scanning Skin Layers...</h3>
                        <p className="text-slate-500 font-medium">Our AI is detecting texture, pores, and hydration levels.</p>
                      </div>

                      <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden shadow-inner">
                        <motion.div 
                          className="bg-gradient-to-r from-brand-coral to-brand-purple h-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${analysisProgress}%` }}
                        />
                      </div>
                      
                      <div className="flex justify-between text-[10px] font-black text-brand-coral tracking-[0.2em] uppercase">
                        <span>Detection</span>
                        <span>Analysis</span>
                        <span>Recommendation</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {step === 3 && routine && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8 pb-20"
            >
              <div className="flex flex-col md:flex-row gap-8 items-start">
                {/* AI Summary */}
                <Card className="w-full md:w-1/3 flex flex-col items-center text-center border-t-4 border-t-brand-purple">
                  <div className="relative w-40 h-40 mb-6">
                    <svg className="w-full h-full" viewBox="0 0 100 100">
                      <circle className="text-slate-100 stroke-current" strokeWidth="8" cx="50" cy="50" r="40" fill="transparent"></circle>
                      <motion.circle 
                        className="text-brand-purple stroke-current" 
                        strokeWidth="8" 
                        strokeLinecap="round" 
                        cx="50" 
                        cy="50" 
                        r="40" 
                        fill="transparent"
                        initial={{ strokeDasharray: "0 251" }}
                        animate={{ strokeDasharray: `${(routine.skinScore / 100) * 251} 251` }}
                        transition={{ duration: 1.5, delay: 0.5 }}
                      ></motion.circle>
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-5xl font-black text-slate-900">{routine.skinScore}</span>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Skin Score</span>
                    </div>
                  </div>

                  <h3 className="text-2xl font-black mb-4 tracking-tight">AI Analysis</h3>
                  <div className="space-y-2 w-full">
                    {routine.detectedIssues.map((issue, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-brand-yellow/20 px-4 py-3 rounded-2xl text-sm font-bold text-slate-700 border border-brand-yellow/30">
                        <AlertCircle size={18} className="text-brand-coral" />
                        {issue}
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 pt-8 border-t border-slate-100 w-full">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Key Ingredients</h4>
                    <div className="flex flex-wrap justify-center gap-2">
                      {routine.ingredients.map((ing, idx) => (
                        <span key={idx} className="px-4 py-1.5 bg-brand-mint/30 text-slate-700 rounded-full text-xs font-bold border border-brand-mint/50">
                          {ing}
                        </span>
                      ))}
                    </div>
                  </div>
                </Card>

                {/* Routine */}
                <div className="flex-1 space-y-8 w-full">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card className="bg-gradient-to-br from-orange-50 to-white">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-orange-500">
                          <Sun size={24} />
                        </div>
                        <h3 className="text-xl font-bold">Morning Routine</h3>
                      </div>
                      <div className="space-y-6">
                        {routine.morning.map((step, idx) => (
                          <div key={idx} className="flex gap-4">
                            <div className="flex flex-col items-center">
                              <div className="w-8 h-8 rounded-full bg-white border-2 border-orange-200 flex items-center justify-center text-xs font-bold text-orange-400">
                                {idx + 1}
                              </div>
                              {idx < routine.morning.length - 1 && <div className="w-0.5 flex-1 bg-orange-100 my-1" />}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">{step.name}</p>
                              <p className="text-xs text-slate-500 mb-1">{step.product}</p>
                              <p className="text-xs text-slate-400 leading-relaxed">{step.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Card>

                    <Card className="bg-gradient-to-br from-indigo-50 to-white">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-500">
                          <Moon size={24} />
                        </div>
                        <h3 className="text-xl font-bold">Evening Routine</h3>
                      </div>
                      <div className="space-y-6">
                        {routine.evening.map((step, idx) => (
                          <div key={idx} className="flex gap-4">
                            <div className="flex flex-col items-center">
                              <div className="w-8 h-8 rounded-full bg-white border-2 border-indigo-200 flex items-center justify-center text-xs font-bold text-indigo-400">
                                {idx + 1}
                              </div>
                              {idx < routine.evening.length - 1 && <div className="w-0.5 flex-1 bg-indigo-100 my-1" />}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">{step.name}</p>
                              <p className="text-xs text-slate-500 mb-1">{step.product}</p>
                              <p className="text-xs text-slate-400 leading-relaxed">{step.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Card>
                  </div>

                  <Card>
                    <h3 className="text-2xl font-bold mb-6 flex items-center gap-2 tracking-tight">
                      <Sparkles className="text-brand-purple" /> Recommended Products
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {routine.products.map((prod, idx) => (
                        <div key={idx} className="p-5 rounded-2xl bg-white border-2 border-slate-50 hover:border-brand-purple/30 transition-all group shadow-sm hover:shadow-md">
                          <p className="text-[10px] font-black text-brand-purple uppercase tracking-[0.2em] mb-1">{prod.brand}</p>
                          <p className="font-bold text-slate-900 group-hover:text-brand-purple transition-colors">{prod.name}</p>
                          <p className="text-xs text-slate-500 mt-2 leading-relaxed">{prod.description}</p>
                        </div>
                      ))}
                    </div>
                  </Card>

                  <Card className="bg-gradient-to-br from-brand-coral to-brand-purple text-white shadow-2xl shadow-brand-purple/20">
                    <h3 className="text-2xl font-black mb-4 flex items-center gap-2 tracking-tight">
                      <CheckCircle2 /> Lifestyle Tips
                    </h3>
                    <ul className="space-y-4">
                      {routine.healthTips.map((tip, idx) => (
                        <li key={idx} className="flex gap-4 text-sm font-medium leading-relaxed bg-white/10 p-3 rounded-2xl backdrop-blur-sm">
                          <div className="mt-1.5 w-2 h-2 rounded-full bg-white shrink-0" />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </Card>

                  <div className="flex justify-center">
                    <Button variant="outline" onClick={() => setStep(2)}>
                      <RefreshCcw size={18} /> Retake Assessment
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="fixed bottom-0 w-full p-4 flex justify-center pointer-events-none">
        <div className="bg-white/50 backdrop-blur-md px-6 py-2 rounded-full border border-white/20 text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400 pointer-events-auto">
          Powered by Gemini AI • Zen Skincare Prototype
        </div>
      </footer>
    </div>
  );
}
