import { describe, expect, it } from 'vitest'
import {
  GetBucketTransferAcceleration,
  ParamRequiredError,
  PutBucketTransferAcceleration,
  ServiceError,
} from '../../src/index.js'
import type { Client } from '../../src/index.js'
import { failure, live, liveBucket, liveClient } from './fixtures/live.js'

const bucket = liveBucket()
const missingBucket = bucket + '-missing'

async function readEnabled(client: Client): Promise<boolean | undefined> {
  const got = await client.send(new GetBucketTransferAcceleration({ bucket }))
  return got.transferAccelerationConfiguration?.enabled
}

async function waitForEnabled(client: Client, expected: boolean): Promise<void> {
  const deadline = Date.now() + 30_000
  for (;;) {
    if ((await readEnabled(client)) === expected) return
    if (Date.now() >= deadline) {
      throw new Error('transfer acceleration did not become ' + String(expected) + ' within 30s')
    }
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }
}

describe.skipIf(!live)('bucket transfer acceleration against the live service', () => {
  const client = liveClient()

  it('enables and disables transfer acceleration', async () => {
    const putDisabled = await client.send(
      new PutBucketTransferAcceleration({
        bucket,
        transferAccelerationConfiguration: { enabled: false },
      }),
    )
    expect(putDisabled.statusCode).toBe(200)
    expect(putDisabled.requestId).toHaveLength(24)

    await waitForEnabled(client, false)

    const gotDisabled = await client.send(new GetBucketTransferAcceleration({ bucket }))
    expect(gotDisabled.statusCode).toBe(200)
    expect(gotDisabled.requestId).toHaveLength(24)
    expect(gotDisabled.transferAccelerationConfiguration).toEqual({ enabled: false })

    const putEnabled = await client.send(
      new PutBucketTransferAcceleration({
        bucket,
        transferAccelerationConfiguration: { enabled: true },
      }),
    )
    expect(putEnabled.statusCode).toBe(200)

    await waitForEnabled(client, true)

    const gotEnabled = await client.send(new GetBucketTransferAcceleration({ bucket }))
    expect(gotEnabled.transferAccelerationConfiguration).toEqual({ enabled: true })
  })

  it('rejects a missing configuration before sending the request', async () => {
    const error = await failure(
      client.send(new PutBucketTransferAcceleration({ bucket })),
      ParamRequiredError,
    )
    expect(error.message).toContain('missing required field, transferAccelerationConfiguration')
  })

  it('reports NoSuchBucket for a bucket that does not exist', async () => {
    const put = await failure(
      client.send(
        new PutBucketTransferAcceleration({
          bucket: missingBucket,
          transferAccelerationConfiguration: { enabled: true },
        }),
      ),
      ServiceError,
    )
    expect(put.statusCode).toBe(404)
    expect(put.code).toBe('NoSuchBucket')

    const get = await failure(
      client.send(new GetBucketTransferAcceleration({ bucket: missingBucket })),
      ServiceError,
    )
    expect(get.statusCode).toBe(404)
    expect(get.code).toBe('NoSuchBucket')
  })

  it('reports invalid credentials as a ServiceError with the service code', async () => {
    const wrong = liveClient({ id: 'invalid-ak', secret: 'invalid-sk' })
    const error = await failure(
      wrong.send(new GetBucketTransferAcceleration({ bucket })),
      ServiceError,
    )
    expect(error.statusCode).toBe(403)
    expect(error.code).toBe('InvalidAccessKeyId')
  })
})
