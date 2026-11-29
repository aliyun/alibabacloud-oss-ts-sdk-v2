import { beforeEach, describe, expect, it } from 'vitest'
import { getObjectToFile, putObjectFromFile } from '../../../src/runtime/client-extensions.harmony.js'
import type { PutObjectRequest } from '../../../src/models/object-basic.js'
import type { FileContent } from '../../../src/runtime/harmony/file-content.js'
import { FileSinkFactory } from '../../../src/runtime/harmony/file-sink.js'
import type { ByteSinkFactory } from '../../../src/transport/types.js'
import type { OperationOptions } from '../../../src/types.js'
import { concatBytes, utf8Decode, utf8Encode } from '../../../src/utils/bytes.js'
import { fileBytes, fileText, openHandles, resetFiles } from '../../fixtures/ohos-file-fs.js'

type ClientApi = Parameters<typeof getObjectToFile>[0]

interface DownloadRequest {
  bucket?: string
  key?: string
  sinkFactory?: ByteSinkFactory
}

interface Sent {
  opName: string
  input: DownloadRequest
  options?: OperationOptions
}

/** Stands in for a `Client`, with the transport's side of the bargain left to each case. */
function fakeClient(reply: (factory?: ByteSinkFactory) => Promise<unknown>): { client: ClientApi; sent: Sent[] } {
  const sent: Sent[] = []
  const api = {
    send(command: { opName: string; input: DownloadRequest }, options?: OperationOptions): Promise<unknown> {
      sent.push({ opName: command.opName, input: command.input, options })
      return reply(command.input.sinkFactory)
    },
  }
  return { client: api as unknown as ClientApi, sent }
}

function aborted(): { aborted: boolean; addEventListener: () => void; removeEventListener: () => void } {
  return { aborted: false, addEventListener: () => {}, removeEventListener: () => {} }
}

const request: DownloadRequest = { bucket: 'bucket', key: 'dir/key.txt' }

describe('OpenHarmony file operations', () => {
  beforeEach(() => {
    resetFiles()
  })

  // The upload hands the transport a file-backed body: the path to open, the length to declare, replay allowed.
  it('uploads the file at the given path without the caller supplying its bytes', async () => {
    const seed = new FileSinkFactory('source.txt').supplier(-1, {})
    await seed.write(utf8Encode('body'))
    await seed.close?.()

    let uploaded: FileContent | undefined
    const client = {
      send: (command: { input: PutObjectRequest }): Promise<object> => {
        uploaded = command.input.body as FileContent | undefined
        return Promise.resolve({})
      },
    } as Parameters<typeof putObjectFromFile>[0]

    await putObjectFromFile(client, { bucket: 'bucket', key: 'key' }, 'source.txt')

    if (uploaded === undefined) throw new Error('the upload carried no body')
    expect(uploaded.path).toBe('source.txt')
    expect(uploaded.length).toBe(4)
    expect(uploaded.oneShot).toBe(false)

    const source = uploaded.source()
    const chunks: Uint8Array[] = []
    for (;;) {
      const chunk = await source.read()
      if (chunk === null) break
      chunks.push(chunk)
    }
    expect(utf8Decode(concatBytes(chunks))).toBe('body')
    // Reading the file to its end closes the handle it opened.
    expect(openHandles()).toBe(0)
  })

  it('streams a download into the file and returns no body', async () => {
    const client = fakeClient(async (factory) => {
      if (factory === undefined) throw new Error('the download came back with no sink to fill')
      const sink = factory.supplier(-1, {})
      await sink.write(utf8Encode('first '))
      await sink.write(utf8Encode('part'))
      await sink.close?.()
      return { body: 'left in memory' }
    })

    const result = await getObjectToFile(client.client, request, 'download.txt')

    expect(client.sent.length).toBe(1)
    expect(client.sent[0].opName).toBe('GetObject')
    expect(fileText('download.txt')).toBe('first part')
    // Those bytes are in the file now, so the result must not offer them a second time.
    expect(result.body).toBeUndefined()
    // The transport closes the sink it was given, so nothing is left holding the file open.
    expect(openHandles()).toBe(0)
  })

  // A factory is asked for a sink per attempt, and a fresh handle is what makes replaying safe.
  it('marks itself replayable and gives each attempt its own file', async () => {
    const client = fakeClient(async (factory) => {
      if (factory === undefined) throw new Error('the download came back with no sink to fill')
      expect(factory.oneShot).toBe(false)
      const first = factory.supplier(-1, {})
      await first.write(utf8Encode('written by the attempt that failed'))
      // The transport gives back the sink of the attempt it is abandoning before asking for the next.
      await first.close?.()
      const second = factory.supplier(-1, {})
      expect(second).not.toBe(first)
      await second.write(utf8Encode('rewritten'))
      await second.close?.()
      return {}
    })

    await getObjectToFile(client.client, request, 'replayed.txt')

    expect(fileText('replayed.txt')).toBe('rewritten')
    expect(openHandles()).toBe(0)
  })

  // A caller's `signal` and retry count have to survive the trip, and their request must not be edited.
  it('adds the sink factory to a copy of the request, leaving the caller request untouched', async () => {
    const signal = aborted()
    const options: OperationOptions = { retryMaxAttempts: 4, readWriteTimeoutMs: 1000, signal }
    const client = fakeClient(() => Promise.resolve({}))

    await getObjectToFile(client.client, request, 'kept.txt', options)

    expect(client.sent[0].input.sinkFactory).toBeDefined()
    expect(request.sinkFactory).toBeUndefined()
    expect(client.sent[0].options?.retryMaxAttempts).toBe(4)
    expect(client.sent[0].options?.readWriteTimeoutMs).toBe(1000)
    expect(client.sent[0].options?.signal).toBe(signal)
  })

  // No sink is made before the body arrives, so a failure leaves the path alone.
  it('leaves no file when the download fails', async () => {
    const failure = new Error('NoSuchKey')
    const client = fakeClient(() => Promise.reject(failure))

    await expect(getObjectToFile(client.client, request, 'failed.txt')).rejects.toBe(failure)

    expect(fileBytes('failed.txt')).toBeUndefined()
    expect(openHandles()).toBe(0)
  })
})
