import { invokeLLM } from "../_core/llm";

export interface TagSuggestion {
  tag: string;
  confidence: number;
  category: "content" | "performer" | "mood" | "setting" | "other";
}

/**
 * Analyze video metadata and content to suggest relevant tags
 */
export async function analyzeContentForTags(
  title: string,
  description: string,
  contentType: string,
  duration?: number
): Promise<TagSuggestion[]> {
  const prompt = `You are an expert content categorization AI for an adult content platform. Analyze the following content metadata and suggest relevant, searchable tags.

Content Title: ${title}
Content Description: ${description}
Content Type: ${contentType}
Duration: ${duration ? `${Math.floor(duration / 60)} minutes` : "Unknown"}

Based on this metadata, suggest 8-12 relevant tags that would help users discover this content. For each tag, provide:
1. The tag name (lowercase, no spaces, use hyphens)
2. A confidence score (0-1)
3. A category (content, performer, mood, setting, or other)

Format your response as a JSON array like this:
[
  {
    "tag": "tag-name",
    "confidence": 0.95,
    "category": "content"
  },
  ...
]

Only return the JSON array, no other text.`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are a content categorization expert. Always respond with valid JSON only.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const messageContent = response.choices[0]?.message?.content;
    if (!messageContent || typeof messageContent !== "string") {
      throw new Error("No response from LLM");
    }

    // Parse JSON response
    const tags = JSON.parse(messageContent) as TagSuggestion[];

    // Filter out low-confidence tags and sort by confidence
    return tags
      .filter((tag) => tag.confidence >= 0.5)
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 12);
  } catch (error) {
    console.error("Error analyzing content for tags:", error);
    return [];
  }
}

/**
 * Analyze video file metadata (if available) for additional tag suggestions
 */
export async function analyzeVideoMetadata(
  videoUrl: string,
  title: string,
  description: string
): Promise<TagSuggestion[]> {
  const prompt = `You are an expert content categorization AI. Based on the video URL and metadata, suggest relevant tags.

Video URL: ${videoUrl}
Title: ${title}
Description: ${description}

Suggest 8-12 relevant, searchable tags. Format as JSON array with tag, confidence (0-1), and category (content/performer/mood/setting/other).
Only return the JSON array.`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are a content categorization expert. Always respond with valid JSON only.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const messageContent = response.choices[0]?.message?.content;
    if (!messageContent || typeof messageContent !== "string") {
      throw new Error("No response from LLM");
    }

    const tags = JSON.parse(messageContent) as TagSuggestion[];
    return tags
      .filter((tag) => tag.confidence >= 0.5)
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 12);
  } catch (error) {
    console.error("Error analyzing video metadata:", error);
    return [];
  }
}

/**
 * Generate tag suggestions for multiple content pieces
 */
export async function batchAnalyzeContent(
  contents: Array<{
    title: string;
    description: string;
    contentType: string;
  }>
): Promise<Map<string, TagSuggestion[]>> {
  const results = new Map<string, TagSuggestion[]>();

  for (const content of contents) {
    const key = `${content.title}-${content.contentType}`;
    const tags = await analyzeContentForTags(
      content.title,
      content.description,
      content.contentType
    );
    results.set(key, tags);
  }

  return results;
}

/**
 * Refine tag suggestions based on user feedback
 */
export async function refineTagSuggestions(
  originalTags: TagSuggestion[],
  userFeedback: {
    accepted: string[];
    rejected: string[];
  }
): Promise<TagSuggestion[]> {
  const prompt = `You are refining tag suggestions based on user feedback.

Original suggested tags: ${JSON.stringify(originalTags)}
User accepted these tags: ${userFeedback.accepted.join(", ")}
User rejected these tags: ${userFeedback.rejected.join(", ")}

Based on this feedback, suggest 5-8 additional tags that would be similar to accepted ones and different from rejected ones.
Format as JSON array with tag, confidence (0-1), and category.
Only return the JSON array.`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are a content categorization expert. Always respond with valid JSON only.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const messageContent = response.choices[0]?.message?.content;
    if (!messageContent || typeof messageContent !== "string") {
      throw new Error("No response from LLM");
    }

    const refinedTags = JSON.parse(messageContent) as TagSuggestion[];
    return refinedTags
      .filter((tag) => tag.confidence >= 0.5)
      .sort((a, b) => b.confidence - a.confidence);
  } catch (error) {
    console.error("Error refining tag suggestions:", error);
    return [];
  }
}
