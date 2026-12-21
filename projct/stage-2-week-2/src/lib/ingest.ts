export const ALLOWED = ['.txt', '.md', '.csv', '.json', '.log']
export const MAX_BYTES = 1_048_576

/** Return an error message for an unusable file, or null if it is acceptable. */
export function validateFile(name: string, size: number): string | null {
  if (!ALLOWED.some((ext) => name.toLowerCase().endsWith(ext))) return 'Unsupported file type. Use .txt, .md, .csv, .json or .log.'
  if (size === 0) return 'File is empty.'
  if (size > MAX_BYTES) return 'File is larger than 1 MB.'
  return null
}

/** Split text into overlapping chunks, as a RAG ingestion step would. */
export function chunkText(text: string, size = 500, overlap = 50): string[] {
  if (overlap >= size) throw new Error('overlap must be smaller than size')
  const chunks: string[] = []
  for (let i = 0; i < text.length; i += size - overlap) chunks.push(text.slice(i, i + size))
  return chunks
}
