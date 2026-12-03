import { describe, expect, it } from 'vitest'
import {
  DeleteBucketTags,
  GetBucketTags,
  ParamRequiredError,
  PutBucketTags,
  ServiceError,
} from '../../src/index.js'
import type { Client } from '../../src/index.js'
import type { GetBucketTagsResult } from '../../src/models/bucket-tags.js'
import { failure, live, liveBucket, liveClient } from './fixtures/live.js'

const bucket = liveBucket()
const missingBucket = bucket + '-missing'

function tagsOf(result: GetBucketTagsResult): string[] {
  return (result.tagging?.tagSet?.tags ?? []).map((tag) => String(tag.key) + '=' + String(tag.value))
}

async function waitForTagCount(client: Client, expected: number): Promise<GetBucketTagsResult> {
  const deadline = Date.now() + 30_000
  for (;;) {
    const got = await client.send(new GetBucketTags({ bucket }))
    if (tagsOf(got).length === expected) return got
    if (Date.now() >= deadline) {
      throw new Error('bucket tags did not reach ' + String(expected) + ' within 30s')
    }
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }
}

describe.skipIf(!live)('bucket tags against the live service', () => {
  const client = liveClient()

  it('reports an empty tag set before any tag is configured', async () => {
    const got = await client.send(new GetBucketTags({ bucket }))
    expect(got.statusCode).toBe(200)
    expect(tagsOf(got)).toEqual([])
  })

  it('puts, reads and deletes the bucket tags', async () => {
    const put = await client.send(
      new PutBucketTags({
        bucket,
        tagging: {
          tagSet: {
            tags: [
              { key: 'key1', value: 'value1' },
              { key: 'key2', value: 'value2' },
            ],
          },
        },
      }),
    )
    expect(put.statusCode).toBe(200)
    expect(put.requestId).toHaveLength(24)

    const got = await waitForTagCount(client, 2)
    expect(tagsOf(got).sort()).toEqual(['key1=value1', 'key2=value2'])

    const deleted = await client.send(new DeleteBucketTags({ bucket }))
    expect(deleted.statusCode).toBe(204)

    const after = await waitForTagCount(client, 0)
    expect(tagsOf(after)).toEqual([])
  })

  it('rejects a missing tagging configuration before sending the request', async () => {
    const error = await failure(client.send(new PutBucketTags({ bucket })), ParamRequiredError)
    expect(error.message).toContain('missing required field, tagging')
  })

  it('reports NoSuchBucket for a bucket that does not exist', async () => {
    const error = await failure(client.send(new GetBucketTags({ bucket: missingBucket })), ServiceError)
    expect(error.statusCode).toBe(404)
    expect(error.code).toBe('NoSuchBucket')
  })

  it('reports invalid credentials as a ServiceError with the service code', async () => {
    const wrong = liveClient({ id: 'invalid-ak', secret: 'invalid-sk' })
    const error = await failure(wrong.send(new GetBucketTags({ bucket })), ServiceError)
    expect(error.statusCode).toBe(403)
    expect(error.code).toBe('InvalidAccessKeyId')
  })
})
