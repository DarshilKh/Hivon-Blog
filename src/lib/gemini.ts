import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function generateSummary(content: string): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Please generate a concise, engaging summary of approximately 200 words for the following blog post content. The summary should capture the key points and be suitable for display on a blog listing page:

${content}

Summary:`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Error generating summary:", error);
    // Fallback: return first 200 words of content stripped of HTML
    const stripped = content.replace(/<[^>]*>/g, "");
    const words = stripped.split(/\s+/).slice(0, 200);
    return words.join(" ") + (words.length >= 200 ? "..." : "");
  }
}
