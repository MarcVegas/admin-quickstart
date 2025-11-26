import { openDB, type IDBPDatabase } from 'idb'

export type GuardianRecord = {
  publicId: string
  firstName: string
  lastName: string
  phoneNumber?: string
  relationship?: string
  image?: string
  students?: { studentId: string; firstName?: string; lastName?: string }[]
}

export type StudentRecord = {
  studentId: string
  firstName?: string
  lastName?: string
  section?: string
  gradeLevel?: number
}

export type PickupQueueItem = {
  id: string // nanoid
  guardianPublicId: string
  studentIds: string[]
  approvedUnlinkedIds?: string[]
  at: string // ISO string
}

let dbPromise: Promise<IDBPDatabase> | null = null

export function getDb () {
  if (!dbPromise) {
    dbPromise = openDB('samsps-offline', 1, {
      upgrade (db) {
        if (!db.objectStoreNames.contains('guardians')) {
          db.createObjectStore('guardians', { keyPath: 'publicId' })
        }
        if (!db.objectStoreNames.contains('students')) {
          db.createObjectStore('students', { keyPath: 'studentId' })
        }
        if (!db.objectStoreNames.contains('pickupQueue')) {
          db.createObjectStore('pickupQueue', { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains('scans')) {
          db.createObjectStore('scans', { autoIncrement: true })
        }
      }
    })
  }
  return dbPromise
}

export async function cacheGuardian (g: GuardianRecord) {
  const db = await getDb()
  await db.put('guardians', g)
}

export async function getGuardian (publicId: string) {
  const db = await getDb()
  return db.get('guardians', publicId) as Promise<GuardianRecord | undefined>
}

export async function cacheStudent (s: StudentRecord) {
  const db = await getDb()
  await db.put('students', s)
}

export async function getStudent (studentId: string) {
  const db = await getDb()
  return db.get('students', studentId) as Promise<StudentRecord | undefined>
}

export async function enqueuePickup (item: PickupQueueItem) {
  const db = await getDb()
  await db.put('pickupQueue', item)
}

export async function listQueuedPickups () {
  const db = await getDb()
  return db.getAll('pickupQueue') as Promise<PickupQueueItem[]>
}

export async function clearQueuedPickup (id: string) {
  const db = await getDb()
  await db.delete('pickupQueue', id)
}


