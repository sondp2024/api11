import React from 'react';
import { DownloadIcon } from './icons';

interface GeneratedImagesProps {
  images: string[];
  isLoading: boolean;
  error: string | null;
}

const downloadImage = (base64Image: string, filename: string) => {
    const link = document.createElement('a');
    link.href = base64Image;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

const GeneratedImages: React.FC<GeneratedImagesProps> = ({ images, isLoading, error }) => {
  const handleDownloadAll = () => {
    images.forEach((img, index) => {
        downloadImage(img, `sondp-${Date.now()}-${index + 1}.png`);
    });
  }

  const ImageSkeleton = () => (
    <div className="aspect-square bg-slate-700 rounded-lg animate-pulse"></div>
  );
  
  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-white">Kết quả</h2>
        {images.length > 0 && (
          <button 
            onClick={handleDownloadAll}
            className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            <DownloadIcon className="w-5 h-5" />
            Tải tất cả
          </button>
        )}
      </div>
      
      <div className="flex-grow">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-4">
            <ImageSkeleton />
            <ImageSkeleton />
            <ImageSkeleton />
            <ImageSkeleton />
          </div>
        ) : error ? (
            <div className="flex items-center justify-center h-full bg-red-900/20 border border-red-500/50 rounded-lg text-red-300 p-4">
                <p><strong>Lỗi:</strong> {error}</p>
            </div>
        ) : images.length > 0 ? (
          <div className="grid grid-cols-2 gap-4">
            {images.map((img, index) => (
              <div key={index} className="relative group aspect-square">
                <img src={img} alt={`generated ${index + 1}`} className="w-full h-full object-cover rounded-lg" />
                 <button 
                    onClick={() => downloadImage(img, `sondp-${Date.now()}-${index + 1}.png`)}
                    className="absolute bottom-2 right-2 bg-black/50 hover:bg-black/75 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Tải ảnh này"
                >
                    <DownloadIcon className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center text-slate-500 border-2 border-dashed border-slate-700 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <h3 className="text-lg font-semibold">Chưa có ảnh nào</h3>
            <p className="max-w-xs">Hãy điền thông tin và nhấn "Tạo ảnh" để xem kết quả kỳ diệu!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GeneratedImages;