import { describe, expect, it } from 'vitest'
import {
  DeleteBucketLogging,
  GetBucketLogging,
  ParamRequiredError,
  PutBucketLogging,
  ServiceError,
} from '../../src/index.js'
import type { Client } from '../../src/index.js'
import { failure, live, liveBucket, liveClient } from './fixtures/live.js'

const bucket = liveBucket()
const missingBucket = bucket + '-missing'
const targetPrefix = 'access-logs/'

// The service returns an empty LoggingEnabled container when logging is disabled.
async function readTarget(client: Client): Promise<string | undefined> {
  const got = await client.send(new GetBucketLogging({ bucket }))
  return got.bucketLoggingStatus?.loggingEnabled?.targetBucket
}

// Configuration writes take several seconds to become visible to reads.
async function waitForTarget(client: Client, target: string | undefined): Promise<void> {
  const deadline = Date.now() + 30_000
  for (;;) {
    if ((await readTarget(client)) === target) return
    if (Date.now() >= deadline) {
      throw new Error('bucket logging did not become ' + String(target) + ' within 30s')
    }
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }
}

describe.skipIf(!live)('bucket logging against the live service', () => {
  const client = liveClient()

  it('puts, reads and deletes the logging configuration', async () => {
    expect(await readTarget(client)).toBeUndefined()

    const put = await client.send(
      new PutBucketLogging({
        bucket,
        bucketLoggingStatus: {
          loggingEnabled: { targetBucket: bucket, targetPrefix },
        },
      }),
    )
    expect(put.statusCode).toBe(200)
    expect(put.requestId).toHaveLength(24)

    await waitForTarget(client, bucket)

    const got = await client.send(new GetBucketLogging({ bucket }))
    expect(got.statusCode).toBe(200)
    const enabled = got.bucketLoggingStatus?.loggingEnabled
    expect(enabled?.targetBucket).toBe(bucket)
    expect(enabled?.targetPrefix).toBe(targetPrefix)

    const deleted = await client.send(new DeleteBucketLogging({ bucket }))
    expect(deleted.statusCode).toBe(204)

    await waitForTarget(client, undefined)
  })

  it('rejects a missing logging configuration before sending the request', async () => {
    const error = await failure(client.send(new PutBucketLogging({ bucket })), ParamRequiredError)
    expect(error.message).toContain('missing required field, bucketLoggingStatus')
  })

  it('reports NoSuchBucket for a bucket that does not exist', async () => {
    const get = await failure(
      client.send(new GetBucketLogging({ bucket: missingBucket })),
      ServiceError,
    )
    expect(get.statusCode).toBe(404)
    expect(get.code).toBe('NoSuchBucket')

    const put = await failure(
      client.send(
        new PutBucketLogging({
          bucket: missingBucket,
          bucketLoggingStatus: { loggingEnabled: { targetBucket: bucket } },
        }),
      ),
      ServiceError,
    )
    expect(put.statusCode).toBe(404)
    expect(put.code).toBe('NoSuchBucket')
  })

  it('reports invalid credentials as a ServiceError with the service code', async () => {
    const wrong = liveClient({ id: 'invalid-ak', secret: 'invalid-sk' })
    const error = await failure(wrong.send(new GetBucketLogging({ bucket })), ServiceError)
    expect(error.statusCode).toBe(403)
    expect(error.code).toBe('InvalidAccessKeyId')
  })
})
