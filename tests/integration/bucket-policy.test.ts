import { describe, expect, it } from 'vitest'
import {
  DeleteBucketPolicy,
  GetBucketPolicy,
  GetBucketPolicyStatus,
  ParamRequiredError,
  PutBucketPolicy,
  PutBucketPublicAccessBlock,
  ServiceError,
} from '../../src/index.js'
import type { Client } from '../../src/index.js'
import { failure, live, liveBucket, liveClient } from './fixtures/live.js'

const bucket = liveBucket()
const missingBucket = bucket + '-missing'

const policyOf = (name: string): string =>
  '{"Version":"1","Statement":[{"Effect":"Allow","Action":["oss:GetObject"],' +
  '"Resource":["acs:oss:*:*:' +
  name +
  '/*"],"Principal":["*"]}]}'

const POLICY = policyOf(bucket)

// Configuration writes take several seconds to become visible to reads.
async function waitForPolicy(client: Client, expected: string): Promise<void> {
  const deadline = Date.now() + 30_000
  for (;;) {
    const got = await client.send(new GetBucketPolicy({ bucket }))
    if (got.body === expected) return
    if (Date.now() >= deadline) {
      throw new Error('bucket policy did not match within 30s')
    }
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }
}

async function waitForPolicyStatus(client: Client, expected: boolean): Promise<void> {
  const deadline = Date.now() + 30_000
  for (;;) {
    const got = await client.send(new GetBucketPolicyStatus({ bucket }))
    if (got.policyStatus?.isPublic === expected) return
    if (Date.now() >= deadline) {
      throw new Error('isPublic did not become ' + String(expected) + ' within 30s')
    }
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }
}

describe.skipIf(!live)('bucket policy against the live service', () => {
  const client = liveClient()

  it('puts, reads, inspects and deletes the policy', async () => {
    // A policy that allows public access is only reported as public once
    // Block Public Access is disabled.
    const unbounded = await client.send(
      new PutBucketPublicAccessBlock({
        bucket,
        publicAccessBlockConfiguration: { blockPublicAccess: false },
      }),
    )
    expect(unbounded.statusCode).toBe(200)

    const before = await failure(client.send(new GetBucketPolicy({ bucket })), ServiceError)
    expect(before.statusCode).toBe(404)

    const put = await client.send(new PutBucketPolicy({ bucket, body: POLICY }))
    expect(put.statusCode).toBe(200)
    expect(put.requestId).toHaveLength(24)

    await waitForPolicy(client, POLICY)

    const got = await client.send(new GetBucketPolicy({ bucket }))
    expect(got.body).toContain('"Effect":"Allow"')
    expect(got.body).toContain('"Version":"1"')

    await waitForPolicyStatus(client, true)
    const status = await client.send(new GetBucketPolicyStatus({ bucket }))
    expect(status.policyStatus).toEqual({ isPublic: true })

    const deleted = await client.send(new DeleteBucketPolicy({ bucket }))
    expect(deleted.statusCode).toBe(204)

    await waitForPolicyStatus(client, false)

    const after = await failure(client.send(new GetBucketPolicy({ bucket })), ServiceError)
    expect(after.statusCode).toBe(404)
  })

  it('rejects a missing policy body before sending the request', async () => {
    const error = await failure(client.send(new PutBucketPolicy({ bucket })), ParamRequiredError)
    expect(error.message).toContain('missing required field, body')
  })

  it('reports NoSuchBucket for a bucket that does not exist', async () => {
    const error = await failure(
      client.send(new GetBucketPolicy({ bucket: missingBucket })),
      ServiceError,
    )
    expect(error.statusCode).toBe(404)
    expect(error.code).toBe('NoSuchBucket')
  })

  it('reports invalid credentials as a ServiceError with the service code', async () => {
    const wrong = liveClient({ id: 'invalid-ak', secret: 'invalid-sk' })
    const error = await failure(wrong.send(new GetBucketPolicy({ bucket })), ServiceError)
    expect(error.statusCode).toBe(403)
    expect(error.code).toBe('InvalidAccessKeyId')
  })
})
