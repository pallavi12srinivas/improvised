import { GoogleGenAI, Type, Modality } from "@google/genai";
import { AnalysisResult, WatermarkOptions } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    isDeepfake: {
      type: Type.BOOLEAN,
      description: "True if the media is likely a deepfake, false otherwise."
    },
    confidenceScore: {
      type: Type.INTEGER,
      description: "A score from 0 to 100 representing confidence in the deepfake assessment. Higher means more certain."
    },
    analysisSummary: {
      type: Type.STRING,
      description: "A detailed paragraph explaining the findings and the reasoning behind the assessment."
    },
    detectedTechniques: {
      type: Type.ARRAY,
      description: "A list of potential manipulation techniques found.",
      items: {
        type: Type.OBJECT,
        properties: {
          technique: {
            type: Type.STRING,
            description: "Name of the technique (e.g., 'Face Swap', 'Lip Sync', 'Expression Transfer')."
          },
          likelihood: {
            type: Type.STRING,
            description: "Likelihood of this technique being used ('High', 'Medium', 'Low')."
          },
          evidence: {
            type: Type.STRING,
            description: "A brief explanation of the evidence for this technique."
          },
          location: {
            type: Type.STRING,
            description: "The specific area in the media where this evidence was found (e.g., 'around the mouth', 'jawline', 'background left')."
          }
        },
      }
    }
  }
};


export async function analyzeMedia(base64Data: string, mimeType: string): Promise<AnalysisResult> {
    try {
        const prompt = `You are a world-class deepfake detection expert system named Aegis. Your task is to analyze the following media for any signs of digital manipulation, such as face swapping, lip-syncing, or expression synthesis.

        Pay close attention to these potential artifacts:
        - Unnatural edges around the face, hair, or jawline.
        - Inconsistent lighting, shadows, and reflections (especially in the eyes).
        - Blurriness, compression artifacts, or mismatched resolution in specific areas.
        - Unnatural skin texture or smoothing.
        - Asymmetry in facial features that looks artificial.
        - Strange or jerky movements, or unnatural blinking patterns.

        Based on your expert analysis, provide a response strictly in the requested JSON format. For each detected technique, you MUST specify the location on the media where the evidence was observed. Do not add any markdown or introductory text. Your assessment should be cautious but firm. If there's any doubt, reflect it in the confidence score.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                parts: [
                    { text: prompt },
                    {
                        inlineData: {
                            data: base64Data,
                            mimeType: mimeType
                        }
                    }
                ]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: analysisSchema,
                temperature: 0.2,
            }
        });

        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText) as AnalysisResult;
        
        if (!result.detectedTechniques) {
            result.detectedTechniques = [];
        }

        return result;
    } catch (error) {
        console.error("Error analyzing media with Gemini:", error);
        throw new Error("Failed to analyze media. The AI service may be unavailable or the content may be unsupported.");
    }
}

export async function applyWatermark(
    base64Data: string, 
    mimeType: string,
    options: WatermarkOptions
): Promise<{ text: string | null; image: string | null }> {
    try {
        const { opacity, size, placement, style, customText, color } = options;

        let watermarkContentInstruction = '';
        switch (style) {
            case 'Icon & Text':
                watermarkContentInstruction = `The watermark should consist of a small, minimalist shield icon and the text "${customText}".`;
                break;
            case 'Icon Only':
                watermarkContentInstruction = 'The watermark should consist of only a small, minimalist shield icon.';
                break;
            case 'Text Only':
                watermarkContentInstruction = `The watermark should consist of only the text "${customText}".`;
                break;
        }

        let placementInstruction = '';
        switch (placement) {
            case 'Tiled':
                placementInstruction = `Overlay this watermark in a repeating grid pattern across the entire image. The individual watermarks in the pattern should be of a ${size.toLowerCase()} size.`;
                break;
            case 'Center':
                placementInstruction = `Place a single, ${size.toLowerCase()}-sized watermark directly in the center of the image.`;
                break;
            case 'Top-Left':
                placementInstruction = `Place a single, ${size.toLowerCase()}-sized watermark in the top-left corner of the image, with a small margin from the edges.`;
                break;
            case 'Top-Right':
                placementInstruction = `Place a single, ${size.toLowerCase()}-sized watermark in the top-right corner of the image, with a small margin from the edges.`;
                break;
            case 'Bottom-Left':
                placementInstruction = `Place a single, ${size.toLowerCase()}-sized watermark in the bottom-left corner of the image, with a small margin from the edges.`;
                break;
            case 'Bottom-Right':
                placementInstruction = `Place a single, ${size.toLowerCase()}-sized watermark in the bottom-right corner of the image, with a small margin from the edges.`;
                break;
        }

        const prompt = `You are a digital security expert. Your task is to apply a subtle but effective tamper-evident watermark to this image.

${watermarkContentInstruction}

${placementInstruction}

The watermark should be semi-transparent, with an opacity of approximately ${opacity}%. It should be ${color.toLowerCase()} in color. It should blend with the image texture so it is not overly distracting, but is clearly visible upon inspection.

Return the modified image. You can also provide a short text confirmation.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: {
                parts: [
                    { text: prompt },
                    {
                        inlineData: {
                            data: base64Data,
                            mimeType: mimeType,
                        },
                    },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });
        
        let textPart: string | null = null;
        let imagePart: string | null = null;

        for (const part of response.candidates[0].content.parts) {
            if (part.text) {
                textPart = part.text;
            } else if (part.inlineData) {
                imagePart = part.inlineData.data;
            }
        }
        
        if (!imagePart) {
            throw new Error("AI did not return a watermarked image.");
        }

        return { text: textPart, image: imagePart };

    } catch (error) {
        console.error("Error applying watermark with Gemini:", error);
        throw new Error("Failed to apply watermark. The AI service may have encountered an issue.");
    }
}