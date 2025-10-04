import { GoogleGenAI, Modality, Part } from "@google/genai";
import { GenerationOptions } from '../types';

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = (error) => reject(error);
  });

export const generateImages = async (options: GenerationOptions, apiKey: string): Promise<string[]> => {
  if (!apiKey) {
    throw new Error("Không tìm thấy API Key. Vui lòng cung cấp Gemini API Key của bạn.");
  }
  const ai = new GoogleGenAI({ apiKey });

  if (options.images.length === 0) {
    throw new Error("Please upload at least one character image.");
  }

  const base64CharacterImages = await Promise.all(
    options.images.map(img => fileToBase64(img.file))
  );

  const characterImageParts: Part[] = base64CharacterImages.map((data, index) => ({
    inlineData: {
      data,
      mimeType: options.images[index].file.type,
    },
  }));

  const allParts: Part[] = [...characterImageParts];

  if (options.backgroundImage) {
    const base64BackgroundImage = await fileToBase64(options.backgroundImage.file);
    const backgroundImagePart: Part = {
      inlineData: {
        data: base64BackgroundImage,
        mimeType: options.backgroundImage.file.type,
      },
    };
    allParts.unshift(backgroundImagePart);
  }


  const promptSegments: string[] = [];
  
  // A more direct and structured prompt to guide the model better and avoid conversational replies.
  promptSegments.push("Tạo một hình ảnh duy nhất, chất lượng cao, dựa trên các chỉ dẫn sau. Chỉ trả về hình ảnh, không trả về văn bản.");

  // Scene description
  let sceneDescription = "Các nhân vật từ ảnh tham chiếu";
  if (options.characterDescription) {
    sceneDescription += ` ${options.characterDescription}`;
  }

  if (options.backgroundImage && options.backgroundContext) {
    sceneDescription += ` trong bối cảnh được mô tả bởi cả hình ảnh nền và văn bản sau: "${options.backgroundContext}"`;
  } else if (options.backgroundImage) {
    sceneDescription += ` trong bối cảnh được cung cấp trong hình ảnh nền`;
  } else if (options.backgroundContext) {
    sceneDescription += ` trong bối cảnh ${options.backgroundContext}`;
  }
  sceneDescription += ".";

  promptSegments.push(`\n**Yêu cầu chính:** ${sceneDescription}`);

  // Rules and constraints
  promptSegments.push("\n**Các quy tắc bắt buộc:**");
  promptSegments.push("- Sử dụng tất cả các hình ảnh nhân vật được cung cấp làm tham chiếu chính.");
  
  if (options.backgroundImage) {
    promptSegments.push("- Sử dụng hình ảnh nền đã cho làm bối cảnh chính.");
  }
  
  if (options.faceReference) {
    promptSegments.push("- **Quan trọng nhất:** Giữ lại chính xác 100% đặc điểm khuôn mặt của các nhân vật từ ảnh gốc.");
  }

  if (options.removeBackground) {
    promptSegments.push("- Tách nền của các nhân vật khỏi ảnh gốc trước khi đặt vào bối cảnh mới.");
  }

  const textPrompt = promptSegments.join('\n');
  allParts.push({ text: textPrompt });


  const generateSingleImage = async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: allParts,
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    const imagePart = response.candidates?.[0]?.content?.parts?.find(
      p => p.inlineData?.mimeType.startsWith('image/')
    );

    if (imagePart?.inlineData) {
      return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
    }

    // If no image, build a detailed, user-friendly error message
    let errorMessage: string;
    const textResponse = response.text?.trim();
    
    if (textResponse) {
      errorMessage = `Tạo ảnh thất bại. AI đã trả lời bằng văn bản thay vì hình ảnh: "${textResponse}"`;
    } else {
      errorMessage = "Tạo ảnh thất bại. AI không trả về hình ảnh hoặc văn bản giải thích.";
    }

    const finishReason = response.candidates?.[0]?.finishReason;
    if (finishReason && finishReason !== 'STOP' && finishReason !== 'FINISH_REASON_UNSPECIFIED') {
        errorMessage += ` (Lý do kết thúc: ${finishReason})`;
    }

    if (response.promptFeedback?.blockReason) {
        errorMessage += ` (Bị chặn: ${response.promptFeedback.blockReason})`;
    }

    throw new Error(errorMessage);
  };

  // Generate 4 images in parallel
  const imagePromises = Array(4).fill(0).map(() => generateSingleImage());
  const results = await Promise.all(imagePromises);
  return results;
};