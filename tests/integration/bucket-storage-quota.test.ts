import { describe, expect, it } from 'vitest'
import {
  DeleteBucketStorageQuota,
  GetBucketStorageQuota,
  OperationError,
  ParamRequiredError,
  PutBucketStorageQuota,
  ServiceError,
} from '../../src/index.js'
import type { Client } from '../../src/index.js'
import { failure, live, liveBucket, liveClient } from './fixtures/live.js'

const bucket = liveBucket()
const missingBucket = bucket + '-missing'
const QUOTA = 10737418240

function isMissingQuota(err: unknown): boolean {
  if (!(err instanceof OperationError)) return false
  const service = err.contains((e) => e instanceof ServiceError)
  return service instanceof ServiceError && service.code === 'NoSuchBucketStorageQuotaConfiguration'
}

async function readQuota(client: Client) {
  try {
    const got = await client.send(new GetBucketStorageQuota({ bucket }))
    return got.quotaConfiguration
  } catch (err) {
    if (isMissingQuota(err)) return undefined
    throw err
  }
}

async function waitForQuota(client: Client): Promise<void> {
  const deadline = Date.now() + 30_000
  for (;;) {
    const quota = await readQuota(client)
    if (quota?.storageQuota === QUOTA) return
    if (Date.now() >= deadline) {
      throw new Error('storage quota did not become ' + String(QUOTA) + ' within 30s')
    }
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }
}

async function waitForNoQuota(client: Client): Promise<void> {
  const deadline = Date.now() + 30_000
  for (;;) {
    const quota = await readQuota(client)
    if ((quota?.storageQuota ?? 0) === 0) return
    if (Date.now() >= deadline) throw new Error('storage quota was not cleared within 30s')
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }
}

describe.skipIf(!live)('bucket storage quota against the live service', () => {
  const client = liveClient()

  it('sets, reads and deletes the storage quota', async () => {
    const put = await client.send(
      new PutBucketStorageQuota({
        bucket,
        quotaConfiguration: { storageQuota: QUOTA, mode: 'Strict' },
      }),
    )
    expect(put.statusCode).toBe(200)
    expect(put.requestId).toHaveLength(24)

    await waitForQuota(client)

    const got = await client.send(new GetBucketStorageQuota({ bucket }))
    expect(got.statusCode).toBe(200)
    expect(got.requestId).toHaveLength(24)
    expect(got.quotaConfiguration?.storageQuota).toBe(QUOTA)
    expect(got.quotaConfiguration?.mode).toBe('Strict')
    expect(typeof got.quotaConfiguration?.currentUsage).toBe('number')
    expect(got.quotaConfiguration?.currentUsage).toBeGreaterThanOrEqual(0)

    const deleted = await client.send(new DeleteBucketStorageQuota({ bucket }))
    expect(deleted.statusCode).toBe(204)
    expect(deleted.requestId).toHaveLength(24)

    await waitForNoQuota(client)
  })

  it('rejects a missing configuration before sending the request', async () => {
    const error = await failure(
      client.send(new PutBucketStorageQuota({ bucket })),
      ParamRequiredError,
    )
    expect(error.message).toContain('missing required field, quotaConfiguration')
  })

  it('reports NoSuchBucket for a bucket that does not exist', async () => {
    const put = await failure(
      client.send(
        new PutBucketStorageQuota({
          bucket: missingBucket,
          quotaConfiguration: { storageQuota: QUOTA, mode: 'Strict' },
        }),
      ),
      ServiceError,
    )
    expect(put.statusCode).toBe(404)
    expect(put.code).toBe('NoSuchBucket')

    const get = await failure(
      client.send(new GetBucketStorageQuota({ bucket: missingBucket })),
      ServiceError,
    )
    expect(get.statusCode).toBe(404)
    expect(get.code).toBe('NoSuchBucket')

    const deleted = await failure(
      client.send(new DeleteBucketStorageQuota({ bucket: missingBucket })),
      ServiceError,
    )
    expect(deleted.statusCode).toBe(404)
    expect(deleted.code).toBe('NoSuchBucket')
  })

  it('reports invalid credentials as a ServiceError with the service code', async () => {
    const wrong = liveClient({ id: 'invalid-ak', secret: 'invalid-sk' })
    const error = await failure(
      wrong.send(new GetBucketStorageQuota({ bucket })),
      ServiceError,
    )
    expect(error.statusCode).toBe(403)
    expect(error.code).toBe('InvalidAccessKeyId')
  })
})
