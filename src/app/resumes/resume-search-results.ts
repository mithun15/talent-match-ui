import { Component, computed, input } from '@angular/core';
import { AngularToolCall, RenderToolCallConfig, ToolRenderer } from '@copilotkit/angular';
import { z } from 'zod';

const searchArgs = z.object({
  query: z.string(),
  resumeIds: z.array(z.string()).optional(),
});

type SearchArgs = z.infer<typeof searchArgs>;

/** Mirrors CandidateMatch in talent-match-ai/indexer/vectorstore.ts. */
export interface CandidateMatch {
  resumeId: string;
  fileName: string;
  score: number;
  chunks: {
    chunkIndex: number;
    /** Where the text comes from; all null for resumes indexed before section detection. */
    section?: string | null;
    companyName?: string | null;
    designation?: string | null;
    projectName?: string | null;
    /** Results are ordered by this: RRF of the fused and cross-encoder ranks. */
    finalRank: number;
    finalScore: number;
    /** Cross-encoder rank and score; both null when the server isn't reranking. */
    rerankRank: number | null;
    rerankScore: number | null;
    /** Reciprocal Rank Fusion of the cosine and BM25 ranks. */
    rrfRank: number;
    rrfScore: number;
    cosineRank: number | null;
    cosine: number;
    /** Both null when the chunk shares no keyword with the query. */
    bm25Rank: number | null;
    bm25: number | null;
    text: string;
  }[];
}

/** Chat card for the agent's search_resumes tool: the chunks it retrieved. */
@Component({
  selector: 'app-resume-search-results',
  templateUrl: './resume-search-results.html',
})
export class ResumeSearchResults implements ToolRenderer<SearchArgs> {
  readonly toolCall = input.required<AngularToolCall<SearchArgs>>();

  /** Undefined until the search finishes, or if it returned a message instead of matches. */
  protected readonly candidates = computed<CandidateMatch[] | undefined>(() => {
    const result = this.toolCall().result;
    if (!result) return undefined;
    try {
      const parsed: unknown = JSON.parse(result);
      return Array.isArray(parsed) ? (parsed as CandidateMatch[]) : undefined;
    } catch {
      return undefined;
    }
  });

  /** "Projects · Hotel Booking Dashboard" or "Experience · Ai Variant · DBA"; empty if unknown. */
  protected source(chunk: CandidateMatch['chunks'][number]): string {
    const section = chunk.section
      ? chunk.section.charAt(0).toUpperCase() + chunk.section.slice(1)
      : '';
    return [section, chunk.projectName, chunk.companyName, chunk.designation]
      .filter(Boolean)
      .join(' · ');
  }

  protected readonly chunkCount = computed(
    () => this.candidates()?.reduce((total, candidate) => total + candidate.chunks.length, 0) ?? 0,
  );
}

export const resumeSearchRenderer: RenderToolCallConfig<SearchArgs> = {
  name: 'search_resumes',
  args: searchArgs,
  component: ResumeSearchResults,
};
