import { useEffect, useState } from 'react'
import type { TextbookSection } from './textbook-match'

export type Textbook = {
  id: string
  scope: string
  subject: string
  title: string
  filename: string
  file: Blob
  pageCount: number
  sections: TextbookSection[]
  indexSource: 'bookmarks' | 'page text' | 'unreadable'
  uploadedAt: string
}

const databaseName = 'studyspace-textbooks-v1'
const storeName = 'books'

function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) { reject(new Error('This browser cannot store PDF textbooks.')); return }
    const request = indexedDB.open(databaseName, 1)
    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore(storeName, { keyPath: 'id' })
      store.createIndex('scope', 'scope')
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('Could not open textbook storage.'))
  })
}

export async function listTextbooks(scope: string): Promise<Textbook[]> {
  const db = await database()
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction(storeName, 'readonly').objectStore(storeName).index('scope').getAll(scope)
      request.onsuccess = () => resolve((request.result as Textbook[]).sort((a, b) => a.title.localeCompare(b.title)))
      request.onerror = () => reject(request.error || new Error('Could not read saved textbooks.'))
    })
  } finally { db.close() }
}

export async function saveTextbook(book: Textbook): Promise<void> {
  const db = await database()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite')
      transaction.objectStore(storeName).put(book)
      transaction.oncomplete = () => resolve()
      transaction.onabort = () => reject(transaction.error || new Error('Could not save this PDF. Browser storage may be full.'))
      transaction.onerror = () => reject(transaction.error || new Error('Could not save this PDF.'))
    })
  } finally { db.close() }
}

export async function removeTextbook(id: string): Promise<void> {
  const db = await database()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite')
      transaction.objectStore(storeName).delete(id)
      transaction.oncomplete = () => resolve()
      transaction.onabort = () => reject(transaction.error || new Error('Could not remove this PDF.'))
      transaction.onerror = () => reject(transaction.error || new Error('Could not remove this PDF.'))
    })
  } finally { db.close() }
}

export async function clearTextbooks(account: string, workspace: string | null): Promise<number> {
  const db = await database()
  try {
    return await new Promise((resolve, reject) => {
      let removed = 0
      const transaction = db.transaction(storeName, 'readwrite')
      const store = transaction.objectStore(storeName)
      const request = store.openCursor()
      request.onsuccess = () => {
        const cursor = request.result
        if (!cursor) return
        const scope = (cursor.value as Textbook).scope
        if (workspace === null ? scope.startsWith(account + ':') : scope === account + ':' + (workspace || 'refresher')) {
          cursor.delete()
          removed++
        }
        cursor.continue()
      }
      request.onerror = () => reject(request.error || new Error('Could not remove saved textbooks.'))
      transaction.oncomplete = () => resolve(removed)
      transaction.onabort = () => reject(transaction.error || new Error('Could not remove saved textbooks.'))
    })
  } finally { db.close() }
}

export function useTextbooks(scope: string) {
  const [books, setBooks] = useState<Textbook[]>([])
  const [error, setError] = useState('')
  async function refresh() {
    try { setBooks(await listTextbooks(scope)); setError('') }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not read saved textbooks.') }
  }
  useEffect(() => { void refresh() }, [scope])
  return { books, error, refresh }
}

export function openTextbook(book: Textbook, page = 1) {
  const url = URL.createObjectURL(new Blob([book.file], { type: 'application/pdf' }))
  window.open(url + '#page=' + Math.max(1, Math.min(book.pageCount, page)), '_blank', 'noopener')
  window.setTimeout(() => URL.revokeObjectURL(url), 60 * 60 * 1000)
}
