declare namespace chrome.ai {
  interface SummarizerOptions {
    lengthPreference?: "short" | "medium" | "long";
    style?: "bullet_points" | "paragraph";
  }

  interface SummarizerResult {
    summary: string;
  }

  interface Summarizer {
    summarize(params: {
      text: string;
      options?: SummarizerOptions;
    }): Promise<SummarizerResult>;
  }

  interface RewriterOptions {
    tone?: "formal" | "casual";
    language?: string;
  }

  interface RewriterResult {
    text: string;
  }

  interface Rewriter {
    rewrite(params: {
      text: string;
      options?: RewriterOptions;
    }): Promise<RewriterResult>;
  }

  interface TranslatorResult {
    text: string;
  }

  interface Translator {
    translate(params: {
      text: string;
      targetLanguage: string;
    }): Promise<TranslatorResult>;
  }

  const summarizer: Summarizer;
  const rewriter: Rewriter;
  const translator: Translator;
}

interface Note {
  id: number;
  text: string;
  summary: string;
  url: string;
  title: string;
  timestamp: string;
}
