import { describe, expect, it } from 'vitest'
import {
  GetBucketHttpsConfig,
  PutBucketHttpsConfig,
} from '../../../src/api/bucket-https-config.js'
import type { OperationOutput } from '../../../src/types.js'
import { SpyBody, textBody } from '../../fixtures/mock-transport.js'
import { headersOf } from '../../fixtures/serialized-headers.js'

const EMPTY_BODY_MD5 = '1B2M2Y8AsgTpgAmY7PhCfg=='
const XML_DECLARATION = '<?xml version="1.0" encoding="UTF-8"?>'

function output(body: string, statusCode = 200): OperationOutput {
  return {
    input: { opName: 'Test', method: 'GET' },
    status: 'OK',
    statusCode,
    headers: { 'x-oss-request-id': 'req-1' },
    body: textBody(body),
  }
}

describe('PutBucketHttpsConfig serialize', () => {
  it('writes the TLS versions with the httpsConfig sub-resource and body MD5', async () => {
    const command = new PutBucketHttpsConfig({
      bucket: 'bucket-1',
      httpsConfiguration: {
        tls: { enable: true, tlsVersions: ['TLSv1.2', 'TLSv1.3'] },
      },
    })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('PutBucketHttpsConfig')
    expect(serialized.method).toBe('PUT')
    expect(serialized.bucket).toBe('bucket-1')
    expect(serialized.parameters).toEqual({ httpsConfig: '' })
    expect(serialized.body).toBe(
      XML_DECLARATION +
        '<HttpsConfiguration><TLS><Enable>true</Enable>' +
        '<TLSVersion>TLSv1.2</TLSVersion><TLSVersion>TLSv1.3</TLSVersion>' +
        '</TLS></HttpsConfiguration>',
    )
    expect(headersOf(serialized)['Content-Type']).toBe('application/xml')
    expect(headersOf(serialized)['Content-MD5']).toBe('4WY/J+pjH/oLIV5oiZiD9g==')
  })

  it('writes the cipher suite configuration', async () => {
    const command = new PutBucketHttpsConfig({
      bucket: 'bucket-1',
      httpsConfiguration: {
        tls: { enable: true, tlsVersions: ['TLSv1.2', 'TLSv1.3'] },
        cipherSuite: {
          enable: true,
          strongCipherSuite: false,
          customCipherSuites: ['ECDHE-ECDSA-AES128-SHA256', 'ECDHE-RSA-AES128-GCM-SHA256'],
          tls13CustomCipherSuites: ['TLS_AES_256_GCM_SHA384'],
        },
      },
    })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(
      XML_DECLARATION +
        '<HttpsConfiguration><TLS><Enable>true</Enable>' +
        '<TLSVersion>TLSv1.2</TLSVersion><TLSVersion>TLSv1.3</TLSVersion></TLS>' +
        '<CipherSuite><Enable>true</Enable><StrongCipherSuite>false</StrongCipherSuite>' +
        '<CustomCipherSuite>ECDHE-ECDSA-AES128-SHA256</CustomCipherSuite>' +
        '<CustomCipherSuite>ECDHE-RSA-AES128-GCM-SHA256</CustomCipherSuite>' +
        '<TLS13CustomCipherSuite>TLS_AES_256_GCM_SHA384</TLS13CustomCipherSuite>' +
        '</CipherSuite></HttpsConfiguration>',
    )
    expect(headersOf(serialized)['Content-MD5']).toBe('99RYqui2jFM+gGtQIko4sw==')
  })

  it('keeps the root element when the configuration is empty', async () => {
    const command = new PutBucketHttpsConfig({ bucket: 'bucket-1', httpsConfiguration: {} })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(XML_DECLARATION + '<HttpsConfiguration/>')
    expect(headersOf(serialized)['Content-MD5']).toBe('S2W1dI6XYCcZWDGC6IAL3A==')
  })

  it('rejects a missing bucket', () => {
    const command = new PutBucketHttpsConfig({
      httpsConfiguration: { tls: { enable: true } },
    })
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('rejects a missing configuration', () => {
    const command = new PutBucketHttpsConfig({ bucket: 'bucket-1' })
    expect(() => command.serialize(command.input)).toThrow(
      'missing required field, httpsConfiguration',
    )
  })
})

describe('PutBucketHttpsConfig deserialize', () => {
  it('reads the common fields and drains the empty body', async () => {
    const command = new PutBucketHttpsConfig({
      bucket: 'bucket-1',
      httpsConfiguration: { tls: { enable: true } },
    })
    const body = new SpyBody()

    const result = await command.deserialize({
      input: { opName: 'Test', method: 'PUT' },
      status: 'OK',
      statusCode: 200,
      headers: { 'x-oss-request-id': 'req-1' },
      body,
    })

    expect(result.statusCode).toBe(200)
    expect(result.requestId).toBe('req-1')
    expect(body.reads).toBe(1)
  })
})

describe('GetBucketHttpsConfig serialize', () => {
  it('sends a bodyless httpsConfig sub-resource GET with the empty-body MD5', async () => {
    const command = new GetBucketHttpsConfig({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('GetBucketHttpsConfig')
    expect(serialized.method).toBe('GET')
    expect(serialized.parameters).toEqual({ httpsConfig: '' })
    expect(headersOf(serialized)).toEqual({
      'Content-Type': 'application/xml',
      'Content-MD5': EMPTY_BODY_MD5,
    })
  })

  it('rejects a missing bucket', () => {
    const command = new GetBucketHttpsConfig({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })
})

describe('GetBucketHttpsConfig deserialize', () => {
  it('reads the TLS versions and the cipher suites', async () => {
    const command = new GetBucketHttpsConfig({ bucket: 'bucket-1' })
    const result = await command.deserialize(
      output(
        '<HttpsConfiguration>' +
          '<TLS><Enable>true</Enable><TLSVersion>TLSv1.2</TLSVersion>' +
          '<TLSVersion>TLSv1.3</TLSVersion></TLS>' +
          '<CipherSuite><Enable>true</Enable><StrongCipherSuite>false</StrongCipherSuite>' +
          '<CustomCipherSuite>ECDHE-ECDSA-AES128-SHA256</CustomCipherSuite>' +
          '<TLS13CustomCipherSuite>TLS_AES_256_GCM_SHA384</TLS13CustomCipherSuite>' +
          '</CipherSuite></HttpsConfiguration>',
      ),
    )
    expect(result.httpsConfiguration).toEqual({
      tls: { enable: true, tlsVersions: ['TLSv1.2', 'TLSv1.3'] },
      cipherSuite: {
        enable: true,
        strongCipherSuite: false,
        customCipherSuites: ['ECDHE-ECDSA-AES128-SHA256'],
        tls13CustomCipherSuites: ['TLS_AES_256_GCM_SHA384'],
      },
    })
    expect(result.statusCode).toBe(200)
    expect(result.requestId).toBe('req-1')
  })

  it('leaves absent containers undefined', async () => {
    const command = new GetBucketHttpsConfig({ bucket: 'bucket-1' })
    const result = await command.deserialize(output('<HttpsConfiguration/>'))
    expect(result.httpsConfiguration).toEqual({ tls: undefined, cipherSuite: undefined })
  })

  it('rejects a body that is not an HttpsConfiguration', async () => {
    const command = new GetBucketHttpsConfig({ bucket: 'bucket-1' })
    await expect(command.deserialize(output('<Error><Code>NoSuchBucket</Code></Error>'))).rejects.toThrow(
      'expected element type <HttpsConfiguration> but have <Error>',
    )
  })
})
