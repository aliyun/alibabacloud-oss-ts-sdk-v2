import { describe, expect, it } from 'vitest'
import {
  DeleteBucketEncryption,
  GetBucketEncryption,
  OperationError,
  ParamRequiredError,
  PutBucketEncryption,
  ServiceError,
} from '../../src/index.js'
import type { Client } from '../../src/index.js'
import type { BucketEncryptionRule } from '../../src/models/bucket-encryption.js'
import { failure, live, liveBucket, liveClient } from './fixtures/live.js'

const bucket = liveBucket()
const missingBucket = bucket + '-missing'

function missingRule(err: unknown): boolean {
  const service = err instanceof OperationError ? err.contains((e) => e instanceof ServiceError) : err
  return service instanceof ServiceError && service.code === 'NoSuchServerSideEncryptionRule'
}

async function readRule(client: Client): Promise<BucketEncryptionRule | undefined> {
  try {
    return (await client.send(new GetBucketEncryption({ bucket }))).serverSideEncryptionRule
  } catch (err) {
    if (missingRule(err)) return undefined
    throw err
  }
}

// Configuration writes take several seconds to become visible to reads.
async function waitForEncryption(
  client: Client,
  sseAlgorithm: string,
  kmsDataEncryption: string,
): Promise<void> {
  const deadline = Date.now() + 30_000
  for (;;) {
    const rule = await readRule(client)
    const apply = rule?.applyServerSideEncryptionByDefault
    if (apply?.sseAlgorithm === sseAlgorithm && apply.kmsDataEncryption === kmsDataEncryption) return
    if (Date.now() >= deadline) {
      throw new Error('bucket encryption did not become ' + sseAlgorithm + '/' + kmsDataEncryption)
    }
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }
}

async function waitForNoEncryption(client: Client): Promise<void> {
  const deadline = Date.now() + 30_000
  for (;;) {
    if ((await readRule(client)) === undefined) return
    if (Date.now() >= deadline) {
      throw new Error('bucket encryption was not removed within 30s')
    }
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }
}

describe.skipIf(!live)('bucket encryption against the live service', () => {
  const client = liveClient()

  it('puts, reads, and deletes the encryption rule', async () => {
    const before = await failure(client.send(new GetBucketEncryption({ bucket })), ServiceError)
    expect(before.statusCode).toBe(404)
    expect(before.code).toBe('NoSuchServerSideEncryptionRule')

    const put = await client.send(
      new PutBucketEncryption({
        bucket,
        serverSideEncryptionRule: {
          applyServerSideEncryptionByDefault: { sseAlgorithm: 'KMS', kmsDataEncryption: 'SM4' },
        },
      }),
    )
    expect(put.statusCode).toBe(200)
    expect(put.requestId).toHaveLength(24)

    await waitForEncryption(client, 'KMS', 'SM4')

    const got = await client.send(new GetBucketEncryption({ bucket }))
    expect(got.statusCode).toBe(200)
    expect(got.serverSideEncryptionRule).toEqual({
      applyServerSideEncryptionByDefault: {
        sseAlgorithm: 'KMS',
        kmsMasterKeyId: undefined,
        kmsDataEncryption: 'SM4',
      },
    })

    const deleted = await client.send(new DeleteBucketEncryption({ bucket }))
    expect(deleted.statusCode).toBe(204)

    await waitForNoEncryption(client)
  })

  it('rejects a missing encryption rule before sending the request', async () => {
    const error = await failure(client.send(new PutBucketEncryption({ bucket })), ParamRequiredError)
    expect(error.message).toContain('missing required field, serverSideEncryptionRule')
  })

  it('reports NoSuchBucket for a bucket that does not exist', async () => {
    const put = await failure(
      client.send(
        new PutBucketEncryption({
          bucket: missingBucket,
          serverSideEncryptionRule: {
            applyServerSideEncryptionByDefault: { sseAlgorithm: 'AES256' },
          },
        }),
      ),
      ServiceError,
    )
    expect(put.statusCode).toBe(404)
    expect(put.code).toBe('NoSuchBucket')

    const get = await failure(
      client.send(new GetBucketEncryption({ bucket: missingBucket })),
      ServiceError,
    )
    expect(get.statusCode).toBe(404)
    expect(get.code).toBe('NoSuchBucket')
  })

  it('reports invalid credentials as a ServiceError with the service code', async () => {
    const wrong = liveClient({ id: 'invalid-ak', secret: 'invalid-sk' })
    const error = await failure(wrong.send(new GetBucketEncryption({ bucket })), ServiceError)
    expect(error.statusCode).toBe(403)
    expect(error.code).toBe('InvalidAccessKeyId')
  })
})
