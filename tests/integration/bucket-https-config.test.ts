import { describe, expect, it } from 'vitest'
import {
  GetBucketHttpsConfig,
  ParamRequiredError,
  PutBucketHttpsConfig,
  ServiceError,
} from '../../src/index.js'
import type { Client } from '../../src/index.js'
import type { HttpsConfiguration } from '../../src/models/bucket-https-config.js'
import { failure, live, liveBucket, liveClient } from './fixtures/live.js'

const bucket = liveBucket()
const missingBucket = bucket + '-missing'

function tlsEnabled(): HttpsConfiguration {
  return { tls: { enable: true, tlsVersions: ['TLSv1.2', 'TLSv1.3'] } }
}

async function readConfiguration(client: Client): Promise<HttpsConfiguration | undefined> {
  const got = await client.send(new GetBucketHttpsConfig({ bucket }))
  return got.httpsConfiguration
}

async function waitForTlsVersions(client: Client): Promise<void> {
  const deadline = Date.now() + 30_000
  for (;;) {
    const configuration = await readConfiguration(client)
    if ((configuration?.tls?.tlsVersions ?? []).length === 2) return
    if (Date.now() >= deadline) throw new Error('TLS versions were not applied within 30s')
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }
}

describe.skipIf(!live)('bucket HTTPS config against the live service', () => {
  const client = liveClient()

  it('sets and reads the TLS versions', async () => {
    const put = await client.send(
      new PutBucketHttpsConfig({ bucket, httpsConfiguration: tlsEnabled() }),
    )
    expect(put.statusCode).toBe(200)
    expect(put.requestId).toHaveLength(24)

    await waitForTlsVersions(client)

    const got = await client.send(new GetBucketHttpsConfig({ bucket }))
    expect(got.statusCode).toBe(200)
    expect(got.requestId).toHaveLength(24)
    expect(got.httpsConfiguration?.tls?.enable).toBe(true)
    expect(got.httpsConfiguration?.tls?.tlsVersions).toEqual(['TLSv1.2', 'TLSv1.3'])
  })

  it('writes the cipher suite configuration', async () => {
    const configuration: HttpsConfiguration = {
      tls: { enable: true, tlsVersions: ['TLSv1.2', 'TLSv1.3'] },
      cipherSuite: {
        enable: true,
        strongCipherSuite: false,
        customCipherSuites: ['ECDHE-ECDSA-AES128-SHA256', 'ECDHE-RSA-AES128-GCM-SHA256'],
        tls13CustomCipherSuites: ['TLS_AES_256_GCM_SHA384', 'TLS_AES_128_GCM_SHA256'],
      },
    }
    const put = await client.send(new PutBucketHttpsConfig({ bucket, httpsConfiguration: configuration }))
    expect(put.statusCode).toBe(200)

    const deadline = Date.now() + 30_000
    for (;;) {
      const got = await readConfiguration(client)
      if ((got?.cipherSuite?.customCipherSuites ?? []).length === 2) break
      if (Date.now() >= deadline) throw new Error('cipher suites were not applied within 30s')
      await new Promise((resolve) => setTimeout(resolve, 2000))
    }

    const got = await readConfiguration(client)
    expect(got?.cipherSuite?.enable).toBe(true)
    expect(got?.cipherSuite?.strongCipherSuite).toBe(false)
    expect(got?.cipherSuite?.customCipherSuites).toEqual([
      'ECDHE-ECDSA-AES128-SHA256',
      'ECDHE-RSA-AES128-GCM-SHA256',
    ])
    // The service may normalize the order of the TLS 1.3 suites.
    expect([...(got?.cipherSuite?.tls13CustomCipherSuites ?? [])].sort()).toEqual(
      ['TLS_AES_128_GCM_SHA256', 'TLS_AES_256_GCM_SHA384'].sort(),
    )
  })

  it('rejects a missing configuration before sending the request', async () => {
    const error = await failure(
      client.send(new PutBucketHttpsConfig({ bucket })),
      ParamRequiredError,
    )
    expect(error.message).toContain('missing required field, httpsConfiguration')
  })

  it('reports NoSuchBucket for a bucket that does not exist', async () => {
    const get = await failure(
      client.send(new GetBucketHttpsConfig({ bucket: missingBucket })),
      ServiceError,
    )
    expect(get.statusCode).toBe(404)
    expect(get.code).toBe('NoSuchBucket')

    const put = await failure(
      client.send(
        new PutBucketHttpsConfig({ bucket: missingBucket, httpsConfiguration: tlsEnabled() }),
      ),
      ServiceError,
    )
    expect(put.statusCode).toBe(404)
    expect(put.code).toBe('NoSuchBucket')
  })

  it('reports invalid credentials as a ServiceError with the service code', async () => {
    const wrong = liveClient({ id: 'invalid-ak', secret: 'invalid-sk' })
    const error = await failure(wrong.send(new GetBucketHttpsConfig({ bucket })), ServiceError)
    expect(error.statusCode).toBe(403)
    expect(error.code).toBe('InvalidAccessKeyId')
  })
})
