import React, { useState } from 'react';

interface Props {
  onImageSelected: (base64: string, mimeType: string) => void;
  isLoading: boolean;
  label?: string;
}

export const ImageUploader: React.FC<Props> = ({ onImageSelected, isLoading, label = "Upload Photo" }) => {
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Remove data URL prefix for API
        const base64Data = base64String.split(',')[1];
        setPreview(base64String);
        // Pass the actual mime type from the file object
        onImageSelected(base64Data, file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className={`relative w-full max-w-sm aspect-video bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden ${isLoading ? 'opacity-50' : ''}`}>
        {preview ? (
          <img src={preview} alt="Preview" className="w-full h-full object-cover" />
        ) : (
          <div className="text-gray-400 text-center p-4">
            <svg className="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="text-sm">{label}</span>
          </div>
        )}
        <input 
          type="file" 
          accept="image/*" 
          capture="environment"
          onChange={handleFileChange}
          disabled={isLoading}
          className="absolute inset-0 opacity-0 cursor-pointer"
        />
      </div>
      {isLoading && <p className="text-indigo-600 font-medium animate-pulse">Analyzing...</p>}
    </div>
  );
};