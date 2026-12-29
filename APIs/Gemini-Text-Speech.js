import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import transportsCity from "./Vocabulary-Data-Level-Two/transportCity-level-two.js";

dotenv.config();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// Folder where audio files will be saved
const outputFolder = path.join(
    process.cwd(),
    "public",
    "audio",
    "vocabulary",
    "A2-Level-Vocab",
    "Transport-City"
);

// Create the folder if it doesn't exist
fs.mkdirSync(outputFolder, { recursive: true });

// Convert German words into safe filenames
function createFileName(word) {
    return word
        .toLowerCase()
        .replace(/ä/g, "ae")
        .replace(/ö/g, "oe")
        .replace(/ü/g, "ue")
        .replace(/ß/g, "ss")
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "");
}

// Generate audio for every word
for (const item of transportsCity) {
    const word = item.word;
    const fileName = `${createFileName(word)}.wav`;
    const filePath = path.join(outputFolder, fileName);

    // Skip files that already exist
    if (fs.existsSync(filePath)) {
        console.log(`Already exists: ${fileName}`);
        continue;
    }

    try {
        console.log(`Generating audio for: ${word}`);

        const response = await ai.models.generateContent({
            model: "gemini-3.8-flash-tts",
            contents: [{
                role: "user",
                parts: [{ text: word }]
            }],
            config: {
                responseModalities: ["AUDIO"],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: {
                            voiceName: "Kore"
                        }
                    }
                }
            }
        });

        const audioData =
            response.candidates[0].content.parts[0].inlineData.data;

        const audioBuffer = Buffer.from(audioData, "base64");

        fs.writeFileSync(filePath, audioBuffer);

        console.log(`Saved: ${fileName}`);

        // Wait one second before requesting the next word
        await new Promise(resolve => setTimeout(resolve, 1000));

    } catch (error) {
        console.error(`Failed to generate: ${word}`, error.message);
    }
}

console.log("Audio generation finished.");
