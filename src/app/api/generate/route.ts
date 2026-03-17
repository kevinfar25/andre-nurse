import { NextRequest, NextResponse } from "next/server";
import { YoutubeTranscript } from "youtube-transcript";
import { execFile } from "child_process";

export const maxDuration = 120;

interface Idea {
  id: number;
  platform: "Instagram" | "TikTok";
  title: string;
  description: string;
  format: string;
  caption: string;
}

function callClaude(prompt: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = execFile(
      "claude",
      ["-p", "--dangerously-skip-permissions"],
      { maxBuffer: 1024 * 1024, timeout: 120_000 },
      (error, stdout, stderr) => {
        if (error) {
          reject(new Error(`Claude CLI error: ${error.message}\n${stderr}`));
          return;
        }
        resolve(stdout.trim());
      }
    );
    child.stdin?.write(prompt);
    child.stdin?.end();
  });
}

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    // Fetch transcript
    let transcript: string;
    try {
      const segments = await YoutubeTranscript.fetchTranscript(url);
      transcript = segments.map((s) => s.text).join(" ");
    } catch {
      return NextResponse.json(
        { error: "Could not fetch transcript. Make sure the video has captions enabled." },
        { status: 400 }
      );
    }

    if (!transcript || transcript.length < 50) {
      return NextResponse.json(
        { error: "Transcript is too short or empty." },
        { status: 400 }
      );
    }

    // Truncate transcript if very long (keep first ~8000 chars)
    const trimmedTranscript =
      transcript.length > 8000
        ? transcript.slice(0, 8000) + "..."
        : transcript;

    const prompt = `You are a social media content strategist. Based on the following YouTube video transcript, generate exactly 10 content ideas — 5 for Instagram and 5 for TikTok.

For each idea, provide:
- platform: either "Instagram" or "TikTok"
- title: a short catchy title for the content piece
- description: 2-3 sentences describing the content idea and how to execute it
- format: the content format (e.g., Reel, Carousel, Story, TikTok Video, TikTok Slideshow, etc.)
- caption: a ready-to-post caption tailored for the platform. For Instagram, include relevant hashtags and a compelling hook. For TikTok, keep it punchy and trend-aware with relevant hashtags.

Respond ONLY with a valid JSON array of objects. No markdown, no code fences, no explanation. Just the raw JSON array.

Each object must have: id (number 1-10), platform, title, description, format, caption.

Here is the transcript:
${trimmedTranscript}`;

    const raw = await callClaude(prompt);

    // Extract JSON from the response (handle potential markdown wrapping)
    let jsonStr = raw;
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      jsonStr = jsonMatch[0];
    }

    const ideas: Idea[] = JSON.parse(jsonStr);

    return NextResponse.json({ ideas });
  } catch (error) {
    console.error("Generate error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Something went wrong" },
      { status: 500 }
    );
  }
}
