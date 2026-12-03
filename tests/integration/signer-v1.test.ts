import { describe, expect, it } from 'vitest'
import {
  Client,
  GetBucketAccessMonitor,
  GetBucketArchiveDirectRead,
  GetBucketCors,
  GetBucketEncryption,
  GetBucketHttpsConfig,
  GetBucketLogging,
  GetBucketPolicy,
  GetBucketPolicyStatus,
  GetBucketPublicAccessBlock,
  GetBucketReferer,
  GetBucketRequestPayment,
  GetBucketResourceGroup,
  GetBucketStorageQuota,
  GetBucketTags,
  GetBucketTransferAcceleration,
  OperationError,
  ServiceError,
} from '../../src/index.js'
import { live, liveBucket, liveConfig } from './fixtures/live.js'

const bucket = liveBucket()

/**
 * One GET per API group. The response body is irrelevant: an answer other than
 * SignatureDoesNotMatch proves that the service accepted the V1 canonical resource.
 */
async function expectSignatureAccepted(label: string, send: () => Promise<unknown>): Promise<void> {
  try {
    await send()
  } catch (error) {
    if (!(error instanceof OperationError)) throw error
    const service = error.contains((cause) => cause instanceof ServiceError)
    expect(service, label).toBeInstanceOf(ServiceError)
    const code = (service as ServiceError).code
    expect(code, label + ' rejected the V1 signature').not.toBe('SignatureDoesNotMatch')
  }
}

describe.skipIf(!live)('V1 signature of the bucket API sub-resources', () => {
  const client = new Client({ ...liveConfig(), signerVersion: 'v1' })

  it('passes the signature check for every bucket API group', async () => {
    const calls: Array<[string, () => Promise<unknown>]> = [
      ['public access block', () => client.send(new GetBucketPublicAccessBlock({ bucket }))],
      ['cors', () => client.send(new GetBucketCors({ bucket }))],
      ['tags', () => client.send(new GetBucketTags({ bucket }))],
      ['policy', () => client.send(new GetBucketPolicy({ bucket }))],
      ['policy status', () => client.send(new GetBucketPolicyStatus({ bucket }))],
      ['encryption', () => client.send(new GetBucketEncryption({ bucket }))],
      ['logging', () => client.send(new GetBucketLogging({ bucket }))],
      ['request payment', () => client.send(new GetBucketRequestPayment({ bucket }))],
      ['access monitor', () => client.send(new GetBucketAccessMonitor({ bucket }))],
      ['storage quota', () => client.send(new GetBucketStorageQuota({ bucket }))],
      ['transfer acceleration', () => client.send(new GetBucketTransferAcceleration({ bucket }))],
      ['resource group', () => client.send(new GetBucketResourceGroup({ bucket }))],
      ['HTTPS config', () => client.send(new GetBucketHttpsConfig({ bucket }))],
      ['archive direct read', () => client.send(new GetBucketArchiveDirectRead({ bucket }))],
      ['referer', () => client.send(new GetBucketReferer({ bucket }))],
    ]

    for (const [label, send] of calls) await expectSignatureAccepted(label, send)
  })
})
