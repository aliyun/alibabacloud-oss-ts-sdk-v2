import { describe, expect, it } from 'vitest'
import {
  GetBucketResourceGroup,
  ParamRequiredError,
  PutBucketResourceGroup,
  ServiceError,
} from '../../src/index.js'
import { failure, live, liveBucket, liveClient } from './fixtures/live.js'

const bucket = liveBucket()
const missingBucket = bucket + '-missing'

describe.skipIf(!live)('bucket resource group against the live service', () => {
  const client = liveClient()

  it('reads and re-applies the resource group of a bucket', async () => {
    const got = await client.send(new GetBucketResourceGroup({ bucket }))
    expect(got.statusCode).toBe(200)
    expect(got.requestId).toHaveLength(24)
    const resourceGroupId = got.bucketResourceGroupConfiguration?.resourceGroupId
    expect(typeof resourceGroupId).toBe('string')
    expect((resourceGroupId ?? '').length).toBeGreaterThan(0)

    const put = await client.send(
      new PutBucketResourceGroup({
        bucket,
        bucketResourceGroupConfiguration: { resourceGroupId },
      }),
    )
    expect(put.statusCode).toBe(200)
    expect(put.requestId).toHaveLength(24)

    const again = await client.send(new GetBucketResourceGroup({ bucket }))
    expect(again.bucketResourceGroupConfiguration?.resourceGroupId).toBe(resourceGroupId)
  })

  it('rejects an unknown resource group with the service code', async () => {
    const error = await failure(
      client.send(
        new PutBucketResourceGroup({
          bucket,
          bucketResourceGroupConfiguration: { resourceGroupId: 'rg-not-exist' },
        }),
      ),
      ServiceError,
    )
    expect(error.statusCode).toBe(400)
    expect(error.code).toBe('ResourceGroupIdPreCheckError')
  })

  it('rejects a missing configuration before sending the request', async () => {
    const error = await failure(
      client.send(new PutBucketResourceGroup({ bucket })),
      ParamRequiredError,
    )
    expect(error.message).toContain('missing required field, bucketResourceGroupConfiguration')
  })

  it('reports NoSuchBucket for a bucket that does not exist', async () => {
    const get = await failure(
      client.send(new GetBucketResourceGroup({ bucket: missingBucket })),
      ServiceError,
    )
    expect(get.statusCode).toBe(404)
    expect(get.code).toBe('NoSuchBucket')
  })

  it('reports invalid credentials as a ServiceError with the service code', async () => {
    const wrong = liveClient({ id: 'invalid-ak', secret: 'invalid-sk' })
    const error = await failure(wrong.send(new GetBucketResourceGroup({ bucket })), ServiceError)
    expect(error.statusCode).toBe(403)
    expect(error.code).toBe('InvalidAccessKeyId')
  })
})
