import { TestBed } from '@angular/core/testing';
import { ResumeSearchResults } from './resume-search-results';

function create(toolCall: object): HTMLElement {
  const fixture = TestBed.createComponent(ResumeSearchResults);
  fixture.componentRef.setInput('toolCall', toolCall);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

function render(toolCall: object): string {
  return (create(toolCall).textContent ?? '').replace(/\s+/g, ' ').trim();
}

describe('ResumeSearchResults', () => {
  const args = { query: 'python developer' };

  const complete = (chunk: object) => ({
    status: 'complete',
    args,
    result: JSON.stringify([
      {
        resumeId: 'r1',
        fileName: 'jane.pdf',
        score: 0.7,
        chunks: [
          {
            chunkIndex: 0,
            finalRank: 2,
            finalScore: 0.833,
            rerankRank: 1,
            rerankScore: -1.234,
            rrfRank: 3,
            rrfScore: 0.7,
            cosineRank: 4,
            cosine: 0.42,
            bm25Rank: 2,
            bm25: 2.5,
            text: 'Built Python pipelines',
            ...chunk,
          },
        ],
      },
    ]),
  });

  const tableRows = (chunk: object) =>
    [...create(complete(chunk)).querySelectorAll('tbody tr')].map((row) =>
      [...row.children].map((cell) => cell.textContent?.trim()),
    );

  it('shows whether a chunk is a job or a project', () => {
    const text = render(
      complete({ section: 'projects', projectName: 'Hotel Booking Dashboard', companyName: null }),
    );

    expect(text).toContain('Projects · Hotel Booking Dashboard');
  });

  it('shows no source for chunks indexed without section details', () => {
    expect(render(complete({}))).not.toContain('·');
  });

  it('shows progress while the search runs', () => {
    expect(render({ status: 'executing', args })).toContain('Searching resumes');
  });

  it('lists the retrieved chunks by resume', () => {
    // Resume text is untrusted, so markup in it must show as plain text.
    const text = render(complete({ text: 'Built <b>Python</b> pipelines' }));

    expect(text).toContain('Retrieved 1 chunk from 1 resume');
    expect(text).toContain('jane.pdf');
    expect(text).toContain('Chunk 1 of resume');
    expect(text).toContain('Built <b>Python</b> pipelines');
  });

  it('shows the final, rerank, RRF, cosine and BM25 rank and score of each chunk', () => {
    expect(tableRows({})).toEqual([
      ['Final', '2', '0.833'],
      ['Rerank', '1', '-1.23'],
      ['RRF', '3', '0.700'],
      ['Cosine', '4', '0.420'],
      ['BM25', '2', '2.50'],
    ]);
  });

  it('shows a dash for BM25 when no keyword matches', () => {
    expect(tableRows({ bm25Rank: null, bm25: null })[4]).toEqual(['BM25', '—', '—']);
  });

  it('shows dashes for rerank when the server is not reranking', () => {
    expect(tableRows({ rerankRank: null, rerankScore: null })[1]).toEqual(['Rerank', '—', '—']);
  });

  it('shows the message when the search returns no matches', () => {
    const result = 'No indexed resumes were found.';

    expect(render({ status: 'complete', args, result })).toBe(result);
  });
});
