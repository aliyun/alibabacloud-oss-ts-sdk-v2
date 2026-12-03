import { describe, expect, it } from 'vitest'
import {
  GetBucketAccessMonitor,
  ParamRequiredError,
  PutBucketAccessMonitor,
  ServiceError,
} from '../../src/index.js'
import type { Client } from '../../src/index.js'
import { failure, live, liveBucket, liveClient } from './fixtures/live.js'

const bucket = liveBucket()
const missingBucket = bucket + '-missing'

async function readStatus(client: Client): Promise<string | undefined> {
  const got = await client.send(new GetBucketAccessMonitor({ bucket }))
  return got.accessMonitorConfiguration?.status
}

async function waitForStatus(client: Client, expected: string): Promise<void> {
  const deadline = Date.now() + 30_000
  for (;;) {
    if ((await readStatus(client)) === expected) return
    if (Date.now() >= deadline) {
      throw new Error('access monitor status did not become ' + expected + ' within 30s')
    }
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }
}

describe.skipIf(!live)('bucket access monitor against the live service', () => {
  const client = liveClient()

  it('enables and disables access tracking', async () => {
    await waitForStatus(client, 'Disabled')

    const putEnabled = await client.send(
      new PutBucketAccessMonitor({
        bucket,
        accessMonitorConfiguration: { status: 'Enabled' },
      }),
    )
    expect(putEnabled.statusCode).toBe(200)
    expect(putEnabled.requestId).toHaveLength(24)

    await waitForStatus(client, 'Enabled')

    const got = await client.send(new GetBucketAccessMonitor({ bucket }))
    expect(got.statusCode).toBe(200)
    expect(got.accessMonitorConfiguration).toEqual({ status: 'Enabled' })

    const putDisabled = await client.send(
      new PutBucketAccessMonitor({
        bucket,
        accessMonitorConfiguration: { status: 'Disabled' },
      }),
    )
    expect(putDisabled.statusCode).toBe(200)

    await waitForStatus(client, 'Disabled')
  })

  it('rejects a missing configuration before sending the request', async () => {
    const error = await failure(client.send(new PutBucketAccessMonitor({ bucket })), ParamRequiredError)
    expect(error.message).toContain('missing required field, accessMonitorConfiguration')
  })

  it('reports NoSuchBucket for a bucket that does not exist', async () => {
    const get = await failure(
      client.send(new GetBucketAccessMonitor({ bucket: missingBucket })),
      ServiceError,
    )
    expect(get.statusCode).toBe(404)
    expect(get.code).toBe('NoSuchBucket')
  })

  it('reports invalid credentials as a ServiceError with the service code', async () => {
    const wrong = liveClient({ id: 'invalid-ak', secret: 'invalid-sk' })
    const error = await failure(wrong.send(new GetBucketAccessMonitor({ bucket })), ServiceError)
    expect(error.statusCode).toBe(403)
    expect(error.code).toBe('InvalidAccessKeyId')
  })
})
