import { describe, expect, it } from 'vitest'
import {
  DeleteBucketEncryption,
  GetBucketEncryption,
  PutBucketEncryption,
} from '../../../src/api/bucket-encryption.js'
import type { OperationOutput } from '../../../src/types.js'
import { SpyBody, textBody } from '../../fixtures/mock-transport.js'
import { headersOf } from '../../fixtures/serialized-headers.js'

const EMPTY_BODY_MD5 = '1B2M2Y8AsgTpgAmY7PhCfg=='
const XML_DECLARATION = '<?xml version="1.0" encoding="UTF-8"?>'

function output(body: string, statusCode = 200): OperationOutput {
  return {
    input: { opName: 'Test', method: 'GET' },
    status: statusCode === 204 ? 'No Content' : 'OK',
    statusCode,
    headers: { 'x-oss-request-id': 'req-1' },
    body: textBody(body),
  }
}

const KMS_SM4_BODY =
  XML_DECLARATION +
  '<ServerSideEncryptionRule><ApplyServerSideEncryptionByDefault>' +
  '<SSEAlgorithm>KMS</SSEAlgorithm><KMSDataEncryption>SM4</KMSDataEncryption>' +
  '</ApplyServerSideEncryptionByDefault></ServerSideEncryptionRule>'

describe('PutBucketEncryption serialize', () => {
  it('writes the rule in Go field order with the encryption sub-resource and body MD5', async () => {
    const command = new PutBucketEncryption({
      bucket: 'bucket-1',
      serverSideEncryptionRule: {
        applyServerSideEncryptionByDefault: { sseAlgorithm: 'KMS', kmsDataEncryption: 'SM4' },
      },
    })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('PutBucketEncryption')
    expect(serialized.method).toBe('PUT')
    expect(serialized.bucket).toBe('bucket-1')
    expect(serialized.parameters).toEqual({ encryption: '' })
    expect(serialized.body).toBe(KMS_SM4_BODY)
    expect(headersOf(serialized)['Content-Type']).toBe('application/xml')
    expect(headersOf(serialized)['Content-MD5']).toBe('GEMz2a5tqtL7qs1rV5WmkQ==')
  })

  it('places KMSMasterKeyID between SSEAlgorithm and KMSDataEncryption', async () => {
    const command = new PutBucketEncryption({
      bucket: 'bucket-1',
      serverSideEncryptionRule: {
        applyServerSideEncryptionByDefault: {
          sseAlgorithm: 'KMS',
          kmsMasterKeyId: '9468da86-3509-4f8d-a61e-6eab1eac****',
          kmsDataEncryption: 'SM4',
        },
      },
    })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(
      XML_DECLARATION +
        '<ServerSideEncryptionRule><ApplyServerSideEncryptionByDefault>' +
        '<SSEAlgorithm>KMS</SSEAlgorithm>' +
        '<KMSMasterKeyID>9468da86-3509-4f8d-a61e-6eab1eac****</KMSMasterKeyID>' +
        '<KMSDataEncryption>SM4</KMSDataEncryption>' +
        '</ApplyServerSideEncryptionByDefault></ServerSideEncryptionRule>',
    )
    expect(headersOf(serialized)['Content-MD5']).toBe('oGOEV6K5MoD+aNlxW8LPGA==')
  })

  it('emits only SSEAlgorithm for AES256', async () => {
    const command = new PutBucketEncryption({
      bucket: 'bucket-1',
      serverSideEncryptionRule: {
        applyServerSideEncryptionByDefault: { sseAlgorithm: 'AES256' },
      },
    })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(
      XML_DECLARATION +
        '<ServerSideEncryptionRule><ApplyServerSideEncryptionByDefault>' +
        '<SSEAlgorithm>AES256</SSEAlgorithm>' +
        '</ApplyServerSideEncryptionByDefault></ServerSideEncryptionRule>',
    )
    expect(headersOf(serialized)['Content-MD5']).toBe('eF6BcKvySXq2MceQv/t4UA==')
  })

  it('always emits the rule root element', async () => {
    const command = new PutBucketEncryption({ bucket: 'bucket-1', serverSideEncryptionRule: {} })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(XML_DECLARATION + '<ServerSideEncryptionRule/>')
    expect(headersOf(serialized)['Content-MD5']).toBe('DVi4IINGAFGIG9u83TyfOA==')
  })

  it('rejects a missing bucket', () => {
    const command = new PutBucketEncryption({ serverSideEncryptionRule: {} })
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('rejects a missing encryption rule', () => {
    const command = new PutBucketEncryption({ bucket: 'bucket-1' })
    expect(() => command.serialize(command.input)).toThrow(
      'missing required field, serverSideEncryptionRule',
    )
  })
})

describe('PutBucketEncryption deserialize', () => {
  it('reads the common fields and drains the empty body', async () => {
    const command = new PutBucketEncryption({ bucket: 'bucket-1', serverSideEncryptionRule: {} })
    const body = new SpyBody()

    const result = await command.deserialize({
      input: { opName: 'Test', method: 'PUT' },
      status: 'OK',
      statusCode: 200,
      headers: { 'x-oss-request-id': 'req-1' },
      body,
    })

    expect(result).toEqual({
      status: 'OK',
      statusCode: 200,
      requestId: 'req-1',
      headers: { 'x-oss-request-id': 'req-1' },
    })
    expect(body.reads).toBe(1)
  })
})

describe('GetBucketEncryption serialize', () => {
  it('sends a bodyless encryption sub-resource GET with the empty-body MD5', async () => {
    const command = new GetBucketEncryption({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('GetBucketEncryption')
    expect(serialized.method).toBe('GET')
    expect(serialized.parameters).toEqual({ encryption: '' })
    expect(headersOf(serialized)).toEqual({
      'Content-Type': 'application/xml',
      'Content-MD5': EMPTY_BODY_MD5,
    })
  })

  it('rejects a missing bucket', () => {
    const command = new GetBucketEncryption({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })
})

describe('GetBucketEncryption deserialize', () => {
  it('reads the default encryption method', async () => {
    const command = new GetBucketEncryption({ bucket: 'bucket-1' })
    const result = await command.deserialize(
      output(
        XML_DECLARATION +
          '<ServerSideEncryptionRule><ApplyServerSideEncryptionByDefault>' +
          '<SSEAlgorithm>KMS</SSEAlgorithm><KMSDataEncryption>SM4</KMSDataEncryption>' +
          '</ApplyServerSideEncryptionByDefault></ServerSideEncryptionRule>',
      ),
    )

    expect(result.serverSideEncryptionRule).toEqual({
      applyServerSideEncryptionByDefault: { sseAlgorithm: 'KMS', kmsDataEncryption: 'SM4' },
    })
    expect(result.statusCode).toBe(200)
    expect(result.requestId).toBe('req-1')
  })

  it('reads a KMS rule with an explicit CMK ID', async () => {
    const command = new GetBucketEncryption({ bucket: 'bucket-1' })
    const result = await command.deserialize(
      output(
        '<ServerSideEncryptionRule><ApplyServerSideEncryptionByDefault>' +
          '<SSEAlgorithm>KMS</SSEAlgorithm><KMSMasterKeyID>key-1</KMSMasterKeyID>' +
          '</ApplyServerSideEncryptionByDefault></ServerSideEncryptionRule>',
      ),
    )
    expect(result.serverSideEncryptionRule).toEqual({
      applyServerSideEncryptionByDefault: {
        sseAlgorithm: 'KMS',
        kmsMasterKeyId: 'key-1',
        kmsDataEncryption: undefined,
      },
    })
  })

  it('reports a root without the default method as an empty rule', async () => {
    const command = new GetBucketEncryption({ bucket: 'bucket-1' })
    const result = await command.deserialize(output('<ServerSideEncryptionRule></ServerSideEncryptionRule>'))
    expect(result.serverSideEncryptionRule).toEqual({})
  })

  it('rejects a body that is not a ServerSideEncryptionRule', async () => {
    const command = new GetBucketEncryption({ bucket: 'bucket-1' })
    await expect(command.deserialize(output('<Error><Code>NoSuchBucket</Code></Error>'))).rejects.toThrow(
      'expected element type <ServerSideEncryptionRule> but have <Error>',
    )
  })
})

describe('DeleteBucketEncryption', () => {
  it('sends a bodyless DELETE with the encryption sub-resource', async () => {
    const command = new DeleteBucketEncryption({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('DeleteBucketEncryption')
    expect(serialized.method).toBe('DELETE')
    expect(serialized.parameters).toEqual({ encryption: '' })
    expect(headersOf(serialized)).toEqual({
      'Content-Type': 'application/xml',
      'Content-MD5': EMPTY_BODY_MD5,
    })
  })

  it('rejects a missing bucket', () => {
    const command = new DeleteBucketEncryption({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('reads the common fields of a 204 and drains the body', async () => {
    const command = new DeleteBucketEncryption({ bucket: 'bucket-1' })
    const body = new SpyBody()

    const result = await command.deserialize({
      input: { opName: 'Test', method: 'DELETE' },
      status: 'No Content',
      statusCode: 204,
      headers: { 'x-oss-request-id': 'req-1' },
      body,
    })

    expect(result.statusCode).toBe(204)
    expect(body.reads).toBe(1)
  })
})
