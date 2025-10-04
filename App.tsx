import React, { useState } from 'react';
import ControlPanel from './components/ControlPanel';
import GeneratedImages from './components/GeneratedImages';
import { Resolution } from './types';
import { generateImages } from './services/geminiService';

interface ImageFile {
  file: File;
  preview: string;
}

function App() {
  const [apiKey, setApiKey] = useState('');
  const [images, setImages] = useState<ImageFile[]>([]);
  const [characterDescription, setCharacterDescription] = useState('');
  const [backgroundContext, setBackgroundContext] = useState('');
  const [backgroundImage, setBackgroundImage] = useState<ImageFile | null>(null);
  const [removeBackground, setRemoveBackground] = useState(false);
  const [faceReference, setFaceReference] = useState(true);
  const [resolution, setResolution] = useState<Resolution>(Resolution.STANDARD);

  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!apiKey.trim()) {
      setError("Vui lòng nhập API Key của bạn để tiếp tục.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);

    try {
      const results = await generateImages({
        characterDescription,
        backgroundContext,
        removeBackground,
        faceReference,
        resolution,
        images,
        backgroundImage,
      }, apiKey);
      setGeneratedImages(results);
    } catch (e: any) {
      setError(e.message || 'An unknown error occurred.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4 sm:p-8 font-sans">
      <div className="container mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
            TẠO ẢNH SHOP THỜI TRANG ĐỒNG PHỤC SONDP
          </h1>
          <p className="text-slate-400 mt-2">Biến ý tưởng của bạn thành hình ảnh nhân vật độc đáo</p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2">
            <ControlPanel
              apiKey={apiKey}
              setApiKey={setApiKey}
              images={images}
              setImages={setImages}
              characterDescription={characterDescription}
              setCharacterDescription={setCharacterDescription}
              backgroundContext={backgroundContext}
              setBackgroundContext={setBackgroundContext}
              backgroundImage={backgroundImage}
              setBackgroundImage={setBackgroundImage}
              removeBackground={removeBackground}
              setRemoveBackground={setRemoveBackground}
              faceReference={faceReference}
              setFaceReference={setFaceReference}
              resolution={resolution}
              setResolution={setResolution}
              onGenerate={handleGenerate}
              isLoading={isLoading}
            />
          </div>
          <div className="lg:col-span-3">
            <GeneratedImages
              images={generatedImages}
              isLoading={isLoading}
              error={error}
            />
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;