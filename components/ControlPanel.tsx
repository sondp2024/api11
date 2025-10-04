import React, { useRef, useState } from 'react';
import { Resolution } from '../types';
import { UploadIcon, DeleteIcon, SparklesIcon, EyeIcon, EyeOffIcon } from './icons';

interface ImageFile {
  file: File;
  preview: string;
}

interface ControlPanelProps {
  apiKey: string;
  setApiKey: (value: string) => void;
  images: ImageFile[];
  setImages: React.Dispatch<React.SetStateAction<ImageFile[]>>;
  characterDescription: string;
  setCharacterDescription: (value: string) => void;
  backgroundContext: string;
  setBackgroundContext: (value: string) => void;
  backgroundImage: ImageFile | null;
  setBackgroundImage: React.Dispatch<React.SetStateAction<ImageFile | null>>;
  removeBackground: boolean;
  setRemoveBackground: (value: boolean) => void;
  faceReference: boolean;
  setFaceReference: (value: boolean) => void;
  resolution: Resolution;
  setResolution: (value: Resolution) => void;
  onGenerate: () => void;
  isLoading: boolean;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  apiKey,
  setApiKey,
  images,
  setImages,
  characterDescription,
  setCharacterDescription,
  backgroundContext,
  setBackgroundContext,
  backgroundImage,
  setBackgroundImage,
  removeBackground,
  setRemoveBackground,
  faceReference,
  setFaceReference,
  resolution,
  setResolution,
  onGenerate,
  isLoading
}) => {
  const characterFileInputRef = useRef<HTMLInputElement>(null);
  const backgroundFileInputRef = useRef<HTMLInputElement>(null);
  const [showApiKey, setShowApiKey] = useState(false);

  const handleCharacterFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files).map(file => ({
        file,
        preview: URL.createObjectURL(file),
      }));
      setImages(prev => [...prev, ...filesArray]);
    }
  };

  const removeCharacterImage = (index: number) => {
    const imageToRemove = images[index];
    URL.revokeObjectURL(imageToRemove.preview);
    setImages(images.filter((_, i) => i !== index));
  };

  const handleBackgroundFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (backgroundImage) {
        URL.revokeObjectURL(backgroundImage.preview);
      }
      setBackgroundImage({
        file,
        preview: URL.createObjectURL(file),
      });
      e.target.value = ''; // Reset file input
    }
  };

  const removeBackgroundImage = () => {
    if (backgroundImage) {
      URL.revokeObjectURL(backgroundImage.preview);
      setBackgroundImage(null);
    }
  };


  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 flex flex-col gap-6 h-full text-slate-200">
      <input type="file" multiple accept="image/*" ref={characterFileInputRef} onChange={handleCharacterFileChange} className="hidden" />
      <input type="file" accept="image/*" ref={backgroundFileInputRef} onChange={handleBackgroundFileChange} className="hidden" />

      <div>
        <label htmlFor="api-key" className="text-lg font-semibold mb-2 block">Gemini API Key</label>
        <div className="relative">
            <input
                id="api-key"
                type={showApiKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Nhập API Key của bạn tại đây"
                className="w-full bg-slate-700/50 border border-slate-600 rounded-lg p-3 pr-10 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                aria-label="Gemini API Key"
            />
            <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-200"
                aria-label={showApiKey ? 'Ẩn API Key' : 'Hiện API Key'}
            >
                {showApiKey ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
            </button>
        </div>
        <p className="text-xs text-slate-400 mt-1">
            API Key của bạn được lưu trữ cục bộ trên trình duyệt. 
            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline ml-1">
            Lấy API Key
            </a>
        </p>
      </div>


      <div>
        <label className="text-lg font-semibold mb-2 block">Upload nhân vật</label>
        <div 
          className="border-2 border-dashed border-slate-600 rounded-lg p-6 text-center cursor-pointer hover:border-blue-500 hover:bg-slate-800 transition-colors"
          onClick={() => characterFileInputRef.current?.click()}
        >
          <UploadIcon className="w-10 h-10 mx-auto text-slate-500 mb-2" />
          <p>Kéo thả hoặc nhấn để chọn ảnh</p>
        </div>
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-4">
          {images.map((image, index) => (
            <div key={index} className="relative group">
              <img src={image.preview} alt={`preview ${index}`} className="w-full h-24 object-cover rounded-md" />
              <button 
                onClick={() => removeCharacterImage(index)}
                className="absolute top-1 right-1 bg-red-600/80 hover:bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <DeleteIcon className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between bg-slate-700/50 p-3 rounded-lg">
        <label htmlFor="remove-bg" className="font-medium">Xóa nền</label>
        <button
            onClick={() => setRemoveBackground(!removeBackground)}
            className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${removeBackground ? 'bg-blue-500' : 'bg-slate-600'}`}
        >
            <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${removeBackground ? 'translate-x-6' : 'translate-x-1'}`}/>
        </button>
      </div>

      <div>
        <label htmlFor="char-desc" className="text-lg font-semibold mb-2 block">Mô tả nhân vật</label>
        <textarea
          id="char-desc"
          rows={3}
          value={characterDescription}
          onChange={(e) => setCharacterDescription(e.target.value)}
          placeholder="VD: một chiến binh cyberpunk, mặc áo giáp neon..."
          className="w-full bg-slate-700/50 border border-slate-600 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
        ></textarea>
      </div>

      <div>
        <label htmlFor="bg-context" className="text-lg font-semibold mb-2 block">Bối cảnh, không gian</label>
        {!backgroundImage ? (
          <div 
            className="border-2 border-dashed border-slate-600 rounded-lg p-4 text-center cursor-pointer hover:border-blue-500 hover:bg-slate-800 transition-colors mb-4"
            onClick={() => backgroundFileInputRef.current?.click()}
          >
            <UploadIcon className="w-8 h-8 mx-auto text-slate-500 mb-1" />
            <p className="text-sm">Tải ảnh bối cảnh (tùy chọn)</p>
          </div>
        ) : (
          <div className="relative group mb-4">
            <img src={backgroundImage.preview} alt="background preview" className="w-full h-32 object-cover rounded-md" />
            <button 
              onClick={removeBackgroundImage}
              className="absolute top-1 right-1 bg-red-600/80 hover:bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <DeleteIcon className="w-4 h-4" />
            </button>
          </div>
        )}
        <textarea
          id="bg-context"
          rows={3}
          value={backgroundContext}
          onChange={(e) => setBackgroundContext(e.target.value)}
          placeholder="VD: trong một thành phố đêm mưa, ánh đèn rực rỡ..."
          className="w-full bg-slate-700/50 border border-slate-600 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
        ></textarea>
      </div>

       <div className="flex items-center justify-between bg-slate-700/50 p-3 rounded-lg">
        <label htmlFor="face-ref" className="font-medium">Tham chiếu 100% khuôn mặt</label>
        <button
            onClick={() => setFaceReference(!faceReference)}
            className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${faceReference ? 'bg-blue-500' : 'bg-slate-600'}`}
        >
            <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${faceReference ? 'translate-x-6' : 'translate-x-1'}`}/>
        </button>
      </div>

      <div>
        <label className="text-lg font-semibold mb-2 block">Chất lượng ảnh</label>
        <div className="flex gap-2">
          {Object.values(Resolution).map(res => (
            <button 
              key={res}
              onClick={() => setResolution(res)}
              className={`flex-1 py-2 px-4 rounded-lg transition-colors text-sm font-semibold ${resolution === res ? 'bg-blue-600 text-white' : 'bg-slate-700/50 hover:bg-slate-700'}`}
            >
              {res}
            </button>
          ))}
        </div>
      </div>
      
      <button 
        onClick={onGenerate}
        disabled={isLoading || images.length === 0}
        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold py-3 px-4 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Đang xử lý...
          </>
        ) : (
          <>
            <SparklesIcon className="w-5 h-5" />
            Tạo ảnh
          </>
        )}
      </button>
    </div>
  );
};

export default ControlPanel;