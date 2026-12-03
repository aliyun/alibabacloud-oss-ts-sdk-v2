import { describe, expect, it } from 'vitest'
import {
  DeleteBucketCors,
  GetBucketCors,
  ParamRequiredError,
  PutBucketCors,
  ServiceError,
} from '../../src/index.js'
import type { Client } from '../../src/index.js'
import { failure, live, liveBucket, liveClient } from './fixtures/live.js'

const bucket = liveBucket()
const missingBucket = bucket + '-missing'

async function waitForRules(client: Client, expected: number): Promise<void> {
  const deadline = Date.now() + 30_000
  for (;;) {
    const got = await client.send(new GetBucketCors({ bucket }))
    if ((got.corsConfiguration?.corsRules ?? []).length === expected) return
    if (Date.now() >= deadline) {
      throw new Error('CORS rules did not reach ' + String(expected) + ' within 30s')
    }
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }
}

describe.skipIf(!live)('bucket CORS against the live service', () => {
  const client = liveClient()

  it('reports NoSuchCORSConfiguration before any rule is set', async () => {
    const error = await failure(client.send(new GetBucketCors({ bucket })), ServiceError)
    expect(error.statusCode).toBe(404)
    expect(error.code).toBe('NoSuchCORSConfiguration')
  })

  it('puts, reads and deletes the CORS rules', async () => {
    const put = await client.send(
      new PutBucketCors({
        bucket,
        corsConfiguration: {
          corsRules: [
            {
              allowedOrigins: ['*'],
              allowedMethods: ['GET', 'HEAD'],
              allowedHeaders: ['GET'],
              exposeHeaders: ['x-oss-test', 'x-oss-test1'],
              maxAgeSeconds: 33012,
            },
            {
              allowedOrigins: ['http://www.example.com'],
              allowedMethods: ['PUT', 'POST'],
              allowedHeaders: ['*'],
              exposeHeaders: ['x-oss-test2', 'x-oss-test3'],
              maxAgeSeconds: 33012,
            },
          ],
          responseVary: true,
        },
      }),
    )
    expect(put.statusCode).toBe(200)
    expect(put.requestId).toHaveLength(24)

    await waitForRules(client, 2)

    const got = await client.send(new GetBucketCors({ bucket }))
    const rules = got.corsConfiguration?.corsRules ?? []
    expect(rules).toHaveLength(2)

    expect(rules[0]?.allowedOrigins).toEqual(['*'])
    expect(rules[0]?.allowedMethods).toEqual(['GET', 'HEAD'])
    expect(rules[0]?.allowedHeaders?.map((header) => header.toLowerCase())).toEqual(['get'])
    expect(rules[0]?.exposeHeaders).toEqual(['x-oss-test', 'x-oss-test1'])
    expect(rules[0]?.maxAgeSeconds).toBe(33012)

    expect(rules[1]?.allowedOrigins).toEqual(['http://www.example.com'])
    expect(rules[1]?.allowedMethods).toEqual(['PUT', 'POST'])
    expect(rules[1]?.allowedHeaders).toEqual(['*'])
    expect(rules[1]?.exposeHeaders).toEqual(['x-oss-test2', 'x-oss-test3'])
    expect(rules[1]?.maxAgeSeconds).toBe(33012)
    expect(got.corsConfiguration?.responseVary).toBe(true)

    const deleted = await client.send(new DeleteBucketCors({ bucket }))
    expect(deleted.statusCode).toBe(204)
  })

  it('reports invalid credentials as a ServiceError with the service code', async () => {
    const wrong = liveClient({ id: 'invalid-ak', secret: 'invalid-sk' })
    const error = await failure(wrong.send(new GetBucketCors({ bucket })), ServiceError)
    expect(error.statusCode).toBe(403)
    expect(error.code).toBe('InvalidAccessKeyId')
  })

  it('rejects a missing configuration before sending the request', async () => {
    const error = await failure(client.send(new PutBucketCors({ bucket })), ParamRequiredError)
    expect(error.message).toContain('missing required field, corsConfiguration')
  })

  it('reports NoSuchBucket for a bucket that does not exist', async () => {
    const error = await failure(client.send(new GetBucketCors({ bucket: missingBucket })), ServiceError)
    expect(error.statusCode).toBe(404)
    expect(error.code).toBe('NoSuchBucket')
  })
})
