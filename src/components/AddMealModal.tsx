import React, { useState, useRef } from 'react';
import { X, Camera, Loader2, Check } from 'lucide-react';
import { analyzeMeal, addMeal } from '../lib/api';
import { format } from 'date-fns';

interface AddMealModalProps {
  date: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddMealModal({ date, onClose, onSuccess }: AddMealModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [analysis, setAnalysis] = useState<{ description: string, calories: number, filename: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [description, setDescription] = useState('');
  const [calories, setCalories] = useState('');
  const [mealType, setMealType] = useState('Breakfast');
  const [time, setTime] = useState(format(new Date(), 'HH:mm'));

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setAnalysis(null);
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    
    setIsAnalyzing(true);
    setError(null);
    
    const formData = new FormData();
    formData.append('image', file);
    
    try {
      const result = await analyzeMeal(formData);
      setAnalysis(result);
      setDescription(result.description);
      setCalories(result.calories.toString());
    } catch (err: any) {
      setError(err.message || 'Failed to analyze image. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSave = async () => {
    if (!file && !description) {
      setError('Please provide an image or description.');
      return;
    }

    setIsSaving(true);
    setError(null);

    const formData = new FormData();
    formData.append('date', date);
    formData.append('time', time);
    formData.append('type', mealType);
    formData.append('description', description);
    formData.append('calories', calories || '0');
    
    if (file && !analysis) {
      // If user didn't analyze, just upload the file
      formData.append('image', file);
    } else if (analysis) {
      // If analyzed, the image is already on the server, but we need to link it.
      // For simplicity, we'll just upload it again or send the filename.
      // Actually, our /api/meals endpoint expects 'image' file. Let's just re-upload it.
      formData.append('image', file!);
    }

    try {
      await addMeal(formData);
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to save meal.');
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-[#fdfbf7] rounded-2xl w-full max-w-md overflow-hidden shadow-xl border border-[#e5e5e5]">
        <div className="flex justify-between items-center p-4 border-b border-dashed border-gray-300">
          <h2 className="text-xl font-hand font-bold text-[#2c2c2c]">Record a Meal</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200 text-gray-500">
            <X size={20} />
          </button>
        </div>

        <div className="p-4 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm border border-red-200">
              {error}
            </div>
          )}

          {/* Image Upload Area */}
          <div 
            className="border-2 border-dashed border-gray-300 rounded-xl h-48 flex flex-col items-center justify-center relative overflow-hidden bg-white cursor-pointer hover:bg-gray-50 transition-colors"
            onClick={() => !preview && fileInputRef.current?.click()}
          >
            {preview ? (
              <>
                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                    setPreview(null);
                    setAnalysis(null);
                  }}
                  className="absolute top-2 right-2 bg-black/50 text-white p-1.5 rounded-full hover:bg-black/70"
                >
                  <X size={16} />
                </button>
              </>
            ) : (
              <div className="text-center text-gray-500 flex flex-col items-center">
                <Camera size={32} className="mb-2 opacity-50" />
                <span className="font-medium">Tap to add photo</span>
                <span className="text-xs mt-1">AI will estimate calories</span>
              </div>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept="image/*" 
              className="hidden" 
            />
          </div>

          {/* AI Analysis Button */}
          {file && !analysis && (
            <button 
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="w-full py-3 bg-[#2c2c2c] text-white rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-black disabled:opacity-70"
            >
              {isAnalyzing ? (
                <><Loader2 size={18} className="animate-spin" /> Analyzing with AI...</>
              ) : (
                <>✨ Analyze with AI</>
              )}
            </button>
          )}

          {/* Form Fields */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Time</label>
              <input 
                type="time" 
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full p-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-200"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Type</label>
              <select 
                value={mealType}
                onChange={(e) => setMealType(e.target.value)}
                className="w-full p-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-200"
              >
                <option>Breakfast</option>
                <option>Lunch</option>
                <option>Dinner</option>
                <option>Snack</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Description / Mood</label>
            <textarea 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="How was it?"
              rows={2}
              className="w-full p-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-200 font-hand text-lg resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Calories (kcal)</label>
            <input 
              type="number" 
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              placeholder="e.g. 350"
              className="w-full p-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-200 font-mono"
            />
          </div>
        </div>

        <div className="p-4 border-t border-dashed border-gray-300">
          <button 
            onClick={handleSave}
            disabled={isSaving || isAnalyzing}
            className="w-full py-3.5 bg-[#d97757] text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#c66546] disabled:opacity-70 shadow-sm"
          >
            {isSaving ? <Loader2 size={20} className="animate-spin" /> : <Check size={20} />}
            Save Entry
          </button>
        </div>
      </div>
    </div>
  );
}
