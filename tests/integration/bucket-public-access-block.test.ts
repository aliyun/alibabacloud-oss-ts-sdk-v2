import { describe, expect, it } from 'vitest'
import {
  DeleteBucketPublicAccessBlock,
  GetBucketPublicAccessBlock,
  ParamRequiredError,
  PutBucketPublicAccessBlock,
  ServiceError,
} from '../../src/index.js'
import type { Client } from '../../src/index.js'
import { failure, live, liveBucket, liveClient } from './fixtures/live.js'

const bucket = liveBucket()
const missingBucket = bucket + '-missing'

// A write to these configurations takes several seconds to become visible to reads.
async function waitForBlockPublicAccess(client: Client, expected: boolean): Promise<void> {
  const deadline = Date.now() + 30_000
  for (;;) {
    const got = await client.send(new GetBucketPublicAccessBlock({ bucket }))
    if (got.publicAccessBlockConfiguration?.blockPublicAccess === expected) return
    if (Date.now() >= deadline) {
      throw new Error('blockPublicAccess did not become ' + String(expected) + ' within 30s')
    }
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }
}

describe.skipIf(!live)('bucket Block Public Access against the live service', () => {
  const client = liveClient()

  it('puts, reads and deletes the configuration', async () => {
    const put = await client.send(
      new PutBucketPublicAccessBlock({
        bucket,
        publicAccessBlockConfiguration: { blockPublicAccess: true },
      }),
    )
    expect(put.statusCode).toBe(200)
    expect(put.requestId).toHaveLength(24)

    await waitForBlockPublicAccess(client, true)

    const deleted = await client.send(new DeleteBucketPublicAccessBlock({ bucket }))
    expect(deleted.statusCode).toBe(204)
  })

  it('writes an explicit false to disable Block Public Access', async () => {
    const put = await client.send(
      new PutBucketPublicAccessBlock({
        bucket,
        publicAccessBlockConfiguration: { blockPublicAccess: false },
      }),
    )
    expect(put.statusCode).toBe(200)

    await waitForBlockPublicAccess(client, false)
  })

  it('reports invalid credentials as a ServiceError with the service code', async () => {
    const wrong = liveClient({ id: 'invalid-ak', secret: 'invalid-sk' })
    const error = await failure(wrong.send(new GetBucketPublicAccessBlock({ bucket })), ServiceError)
    expect(error.statusCode).toBe(403)
    expect(error.code).toBe('InvalidAccessKeyId')
  })

  it('rejects a missing configuration before sending the request', async () => {
    const error = await failure(client.send(new PutBucketPublicAccessBlock({ bucket })), ParamRequiredError)
    expect(error.message).toContain('missing required field, publicAccessBlockConfiguration')
  })

  it('reports NoSuchBucket for a bucket that does not exist', async () => {
    const error = await failure(
      client.send(new GetBucketPublicAccessBlock({ bucket: missingBucket })),
      ServiceError,
    )
    expect(error.statusCode).toBe(404)
    expect(error.code).toBe('NoSuchBucket')
  })
})
