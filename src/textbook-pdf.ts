import { GlobalWorkerOptions, getDocument, type PDFDocumentProxy } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import type { TextbookSection } from './textbook-match'

GlobalWorkerOptions.workerSrc = workerUrl

type OutlineItem = Awaited<ReturnType<PDFDocumentProxy['getOutline']>>[number]

async function outlinePage(document: PDFDocumentProxy, destination: OutlineItem['dest']): Promise<number | null> {
  try {
    const target = typeof destination === 'string' ? await document.getDestination(destination) : destination
    if (!Array.isArray(target) || target.length === 0) return null
    const reference = target[0]
    const index = typeof reference === 'number' ? reference : await document.getPageIndex(reference)
    return Number.isInteger(index) && index >= 0 && index < document.numPages ? index + 1 : null
  } catch { return null }
}

async function bookmarkSections(document: PDFDocumentProxy, onProgress: (message: string) => void): Promise<TextbookSection[]> {
  const outline = await document.getOutline()
  const sections: TextbookSection[] = []
  async function visit(items: OutlineItem[], parents: string[]) {
    for (const item of items) {
      const title = item.title.replace(/\s+/g, ' ').trim()
      if (!title) continue
      const page = await outlinePage(document, item.dest)
      if (page) sections.push({ title, path: [...parents, title].join(' › '), page, kind: 'section' })
      if (item.items?.length) await visit(item.items, [...parents, title])
    }
  }
  await visit(outline || [], [])
  const starts = [...new Set(sections.map(section => section.page))].sort((a, b) => a - b)
  const samples = new Map<number, number[]>()
  for (const [index, start] of starts.entries()) {
    const next = starts[index + 1] || document.numPages + 1
    samples.set(start, Array.from({length: Math.min(2, next - start)}, (_, offset) => start + offset))
  }
  const pages = [...new Set([...samples.values()].flat())].sort((a, b) => a - b)
  const textByPage = new Map<number, string>()
  for (const [index, number] of pages.entries()) {
    if (index === 0 || index % 20 === 0) onProgress(`Reading chapter page ${index + 1} of ${pages.length}…`)
    try {
      const page = await document.getPage(number)
      try {
        const content = await page.getTextContent()
        const text = content.items.filter(item => 'str' in item).map(item => item.str + (item.hasEOL ? '\n' : ' ')).join('').replace(/[ \t]+/g, ' ').trim()
        textByPage.set(number, text.slice(0, 4500))
      } finally { page.cleanup() }
    } catch { /* A chapter title still works when its page text cannot be extracted. */ }
  }
  return sections.map(section => ({ ...section, text: (samples.get(section.page) || []).map(page => textByPage.get(page) || '').join('\n').slice(0, 8000) }))
}

async function pageSections(document: PDFDocumentProxy, onProgress: (message: string) => void): Promise<TextbookSection[]> {
  const sections: TextbookSection[] = []
  for (let number = 1; number <= document.numPages; number++) {
    if (number === 1 || number % 20 === 0) onProgress(`Reading PDF page ${number} of ${document.numPages}…`)
    try {
      const page = await document.getPage(number)
      try {
        const content = await page.getTextContent()
        const items = content.items.filter(item => 'str' in item)
        const text = items.map(item => item.str + (item.hasEOL ? '\n' : ' ')).join('').replace(/[ \t]+/g, ' ').trim()
        if (text.length >= 40) {
          const lines = text.split('\n').map(line => line.trim()).filter(Boolean)
          if (!lines.slice(0, 3).some(line => /^(?:table of )?contents$|^index$/i.test(line))) {
            const heading = lines.slice(0, 12).find(line => /^(?:chapter\s+)?\d+(?:\.\d+)?\s+\S.{3,90}$/i.test(line))
            sections.push({ title: heading || `PDF page ${number}`, path: heading || `PDF page ${number}`, page: number, kind: 'page', text: text.slice(0, 4500) })
          }
        }
      } finally { page.cleanup() }
    } catch { /* Skip an unreadable page and continue indexing the rest of the PDF. */ }
  }
  return sections
}

export async function readTextbookPdf(file: File, onProgress: (message: string) => void): Promise<{
  pageCount: number
  sections: TextbookSection[]
  indexSource: 'bookmarks' | 'page text' | 'unreadable'
}> {
  if (file.size > 500_000_000) throw new Error('Choose a PDF up to 500 MB.')
  if ((await file.slice(0, 5).text()) !== '%PDF-') throw new Error('Choose a valid PDF file.')
  onProgress('Opening PDF and reading its chapter bookmarks…')
  const url = URL.createObjectURL(file)
  try {
    const task = getDocument({ url })
    try {
      const document = await task.promise
      const bookmarks = await bookmarkSections(document, onProgress)
      if (bookmarks.length >= 3) return { pageCount: document.numPages, sections: bookmarks, indexSource: 'bookmarks' }
      const pages = await pageSections(document, onProgress)
      if (pages.length) return { pageCount: document.numPages, sections: pages, indexSource: 'page text' }
      return { pageCount: document.numPages, sections: bookmarks, indexSource: bookmarks.length ? 'bookmarks' : 'unreadable' }
    } finally { await task.destroy() }
  } catch (cause) {
    if (cause instanceof Error && /password/i.test(cause.message)) throw new Error('This PDF is password protected. Use an unlocked copy.')
    throw cause
  } finally { URL.revokeObjectURL(url) }
}
