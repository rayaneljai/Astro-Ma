import {
  CompletePdfProgress,
  applyPdfOverrides,
  buildBaseCompleteBook,
  loadPdfOverrides,
  renderCompleteBookToPdf,
} from './completePdfModel';
import { triggerPdfDownload } from './pdfExporter';

export type { CompletePdfProgress };

/**
 * Generates ONE SINGLE unabridged PDF encyclopedia uniting EVERY PDF sheet
 * from the entire Astro-Ma application (honoring any user edits saved in the
 * PDF Studio unless `ignoreOverrides` is true).
 */
export async function exportCompleteEncyclopediaPdf(options: {
  isEn: boolean;
  onProgress?: (progress: CompletePdfProgress) => void;
  ignoreOverrides?: boolean;
}): Promise<{ filename: string; pageCountEstimate: number; sectionCount: number }> {
  const { isEn, onProgress, ignoreOverrides = false } = options;

  const { cover: baseCover, parts: baseParts } = await buildBaseCompleteBook(isEn);
  const overrides = ignoreOverrides ? {} : loadPdfOverrides(isEn);
  const merged = applyPdfOverrides(baseCover, baseParts, overrides);

  const result = await renderCompleteBookToPdf({
    cover: merged.cover,
    parts: merged.parts,
    disabledPartIds: Array.from(merged.disabledPartSet),
    disabledItemIds: Array.from(merged.disabledItemSet),
    isEn,
    onProgress,
  });

  triggerPdfDownload(result.bytes, result.filename);

  return {
    filename: result.filename,
    pageCountEstimate: result.pageCount,
    sectionCount: result.includedPartsCount,
  };
}
