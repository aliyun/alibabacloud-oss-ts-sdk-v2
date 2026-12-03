import { describe, expect, it } from 'vitest'
import {
  GetBucketRequestPayment,
  ParamRequiredError,
  PutBucketRequestPayment,
  ServiceError,
} from '../../src/index.js'
import type { Client } from '../../src/index.js'
import { failure, live, liveBucket, liveClient } from './fixtures/live.js'

const bucket = liveBucket()
const missingBucket = bucket + '-missing'

async function readPayer(client: Client): Promise<string | undefined> {
  const got = await client.send(new GetBucketRequestPayment({ bucket }))
  return got.requestPaymentConfiguration?.payer
}

async function waitForPayer(client: Client, expected: string): Promise<void> {
  const deadline = Date.now() + 30_000
  for (;;) {
    if ((await readPayer(client)) === expected) return
    if (Date.now() >= deadline) {
      throw new Error('payer did not become ' + expected + ' within 30s')
    }
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }
}

describe.skipIf(!live)('bucket request payment against the live service', () => {
  const client = liveClient()

  it('defaults to BucketOwner and switches to Requester and back', async () => {
    await waitForPayer(client, 'BucketOwner')

    const putRequester = await client.send(
      new PutBucketRequestPayment({
        bucket,
        requestPaymentConfiguration: { payer: 'Requester' },
      }),
    )
    expect(putRequester.statusCode).toBe(200)
    expect(putRequester.requestId).toHaveLength(24)

    await waitForPayer(client, 'Requester')

    const putOwner = await client.send(
      new PutBucketRequestPayment({
        bucket,
        requestPaymentConfiguration: { payer: 'BucketOwner' },
      }),
    )
    expect(putOwner.statusCode).toBe(200)

    await waitForPayer(client, 'BucketOwner')
  })

  it('rejects a missing configuration before sending the request', async () => {
    const error = await failure(client.send(new PutBucketRequestPayment({ bucket })), ParamRequiredError)
    expect(error.message).toContain('missing required field, requestPaymentConfiguration')
  })

  it('rejects an unknown payer value', async () => {
    const error = await failure(
      client.send(
        new PutBucketRequestPayment({
          bucket,
          requestPaymentConfiguration: { payer: 'InvalidPayer' },
        }),
      ),
      ServiceError,
    )
    expect(error.statusCode).toBe(400)
    expect(error.code).toBe('MalformedXML')
  })

  it('reports NoSuchBucket for a bucket that does not exist', async () => {
    const get = await failure(
      client.send(new GetBucketRequestPayment({ bucket: missingBucket })),
      ServiceError,
    )
    expect(get.statusCode).toBe(404)
    expect(get.code).toBe('NoSuchBucket')
  })

  it('reports invalid credentials as a ServiceError with the service code', async () => {
    const wrong = liveClient({ id: 'invalid-ak', secret: 'invalid-sk' })
    const error = await failure(wrong.send(new GetBucketRequestPayment({ bucket })), ServiceError)
    expect(error.statusCode).toBe(403)
    expect(error.code).toBe('InvalidAccessKeyId')
  })
})
