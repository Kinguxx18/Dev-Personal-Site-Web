import { randomBytes } from 'node:crypto'
import { createWriteStream, mkdirSync } from 'node:fs'
import { rm } from 'node:fs/promises'
import { extname, join, parse, resolve } from 'node:path'
import type { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'

// The CV uploaded in About is stored in this folder; the database only keeps
// its file name. In production it must be on a persistent disk.
const CV_FOLDER = resolve(process.env.CV_FOLDER || './uploads')

// "My CV.pdf" -> "My-CV-1a2b3c4d.pdf". The random part keeps a new upload from
// overwriting the current file before the change is saved.
export function toStoredName(originalName: string) {
  if (extname(originalName).toLowerCase() !== '.pdf') {
    throw new Error('The CV must be a PDF file.')
  }
  const name = parse(originalName).name.replace(/[^A-Za-z0-9]+/g, '-')
  return `${name}-${randomBytes(4).toString('hex')}.pdf`
}

// The name visitors get, without the random part.
function toDownloadName(storedName: string) {
  return storedName.replace(/-[0-9a-f]{8}\.pdf$/, '.pdf')
}

// Keystone deletes the previous file when the CV is replaced or removed.
export const cvStorage = {
  async put(name: string, stream: Readable) {
    // Sync on purpose: the file is already arriving, and waiting here loses data.
    mkdirSync(CV_FOLDER, { recursive: true })
    await pipeline(stream, createWriteStream(join(CV_FOLDER, name)))
  },
  async delete(name: string) {
    await rm(join(CV_FOLDER, name), { force: true })
  },
  url: (name: string) => `/cv/${name}`,
}

type DownloadRequest = { params: { name: string } }

type DownloadResponse = {
  headersSent: boolean
  download(path: string, name: string, options: { root: string }, done: (error?: Error) => void): void
  status(code: number): { send(text: string): void }
}

// GET /cv/:name. `root` keeps the request inside CV_FOLDER.
export function downloadCv(req: DownloadRequest, res: DownloadResponse) {
  const { name } = req.params
  res.download(name, toDownloadName(name), { root: CV_FOLDER }, error => {
    if (error && !res.headersSent) res.status(404).send('File not found.')
  })
}
