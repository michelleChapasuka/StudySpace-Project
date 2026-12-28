const databaseName = 'studyspace-openrouter-vault-v1'
const storeName = 'keys'

export type SealedOpenRouterKey = {
  account: string
  version: 1
  key: CryptoKey
  iv: ArrayBuffer
  ciphertext: ArrayBuffer
}

const context = (account: string) => new TextEncoder().encode(`StudySpace OpenRouter key:${account}`)

export async function sealOpenRouterKey(account: string, value: string, cryptography: Crypto = crypto): Promise<SealedOpenRouterKey> {
  if (!cryptography.subtle) throw new Error('This browser cannot securely save the key on this device. Turn off “Remember” to connect for this tab.')
  const key = await cryptography.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
  const iv = cryptography.getRandomValues(new Uint8Array(12)).buffer as ArrayBuffer
  const ciphertext = await cryptography.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: context(account) }, key, new TextEncoder().encode(value)
  )
  return { account, version: 1, key, iv, ciphertext }
}

export async function unsealOpenRouterKey(account: string, record: SealedOpenRouterKey, cryptography: Crypto = crypto): Promise<string> {
  if (record.version !== 1 || record.account !== account || record.key?.type !== 'secret' ||
    record.key.extractable || record.key.algorithm.name !== 'AES-GCM' ||
    !(record.iv instanceof ArrayBuffer) || record.iv.byteLength !== 12 || !(record.ciphertext instanceof ArrayBuffer))
    throw new Error('The saved OpenRouter key could not be read. Replace it in Settings.')
  const plaintext = await cryptography.subtle.decrypt(
    { name: 'AES-GCM', iv: record.iv, additionalData: context(account) }, record.key, record.ciphertext
  )
  return new TextDecoder().decode(plaintext)
}

function openDatabase(): Promise<IDBDatabase> {
  if (!globalThis.indexedDB) throw new Error('This browser cannot save the key on this device. Turn off “Remember” to connect for this tab.')
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(storeName, { keyPath: 'account' })
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('Could not open private browser storage.'))
  })
}

async function readRecord(account: string): Promise<SealedOpenRouterKey | null> {
  const database = await openDatabase()
  try {
    return await new Promise((resolve, reject) => {
      const request = database.transaction(storeName, 'readonly').objectStore(storeName).get(account)
      request.onsuccess = () => resolve(request.result || null)
      request.onerror = () => reject(request.error || new Error('Could not read the saved OpenRouter key.'))
    })
  } finally { database.close() }
}

export async function hasRememberedOpenRouterKey(account: string): Promise<boolean> {
  return Boolean(await readRecord(account))
}

export async function loadRememberedOpenRouterKey(account: string): Promise<string | null> {
  const record = await readRecord(account)
  return record ? unsealOpenRouterKey(account, record) : null
}

export async function saveRememberedOpenRouterKey(account: string, value: string): Promise<void> {
  const record = await sealOpenRouterKey(account, value)
  const database = await openDatabase()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(storeName, 'readwrite')
      transaction.objectStore(storeName).put(record)
      transaction.oncomplete = () => resolve()
      transaction.onabort = () => reject(transaction.error || new Error('Could not save the OpenRouter key.'))
      transaction.onerror = () => reject(transaction.error || new Error('Could not save the OpenRouter key.'))
    })
  } finally { database.close() }
}

export async function removeRememberedOpenRouterKey(account: string): Promise<void> {
  const database = await openDatabase()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(storeName, 'readwrite')
      transaction.objectStore(storeName).delete(account)
      transaction.oncomplete = () => resolve()
      transaction.onabort = () => reject(transaction.error || new Error('Could not remove the saved OpenRouter key.'))
      transaction.onerror = () => reject(transaction.error || new Error('Could not remove the saved OpenRouter key.'))
    })
  } finally { database.close() }
}
