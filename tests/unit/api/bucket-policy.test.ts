import { describe, expect, it } from 'vitest'
import {
  DeleteBucketPolicy,
  GetBucketPolicy,
  GetBucketPolicyStatus,
  PutBucketPolicy,
} from '../../../src/api/bucket-policy.js'
import type { OperationOutput } from '../../../src/types.js'
import { SpyBody, textBody } from '../../fixtures/mock-transport.js'
import { headersOf } from '../../fixtures/serialized-headers.js'

const EMPTY_BODY_MD5 = '1B2M2Y8AsgTpgAmY7PhCfg=='

const MINIMAL_POLICY = '{"Version":"1","Statement":[]}'
const ALLOW_POLICY =
  '{"Version":"1","Statement":[{"Effect":"Allow","Action":"oss:GetObject",' +
  '"Resource":"acs:oss:*:*:bucket-1/*","Principal":"*"}]}'

function output(body: string | undefined, statusCode = 200): OperationOutput {
  return {
    input: { opName: 'Test', method: 'GET' },
    status: statusCode === 204 ? 'No Content' : 'OK',
    statusCode,
    headers: { 'x-oss-request-id': 'req-1' },
    body: body === undefined ? new SpyBody() : textBody(body),
  }
}

describe('PutBucketPolicy serialize', () => {
  it('sends the policy JSON as the body with the policy sub-resource', async () => {
    const command = new PutBucketPolicy({ bucket: 'bucket-1', body: MINIMAL_POLICY })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('PutBucketPolicy')
    expect(serialized.method).toBe('PUT')
    expect(serialized.bucket).toBe('bucket-1')
    expect(serialized.parameters).toEqual({ policy: '' })
    expect(serialized.body).toBe(MINIMAL_POLICY)
    expect(headersOf(serialized)['Content-Type']).toBe('application/json')
    expect(headersOf(serialized)['Content-MD5']).toBe('hR35EzE8eNqFT81qIgv1Fg==')
  })

  it('computes the MD5 of the exact policy body', async () => {
    const command = new PutBucketPolicy({ bucket: 'bucket-1', body: ALLOW_POLICY })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(ALLOW_POLICY)
    expect(headersOf(serialized)['Content-MD5']).toBe('F5WapM5jh2vd8pW3LB3NEw==')
  })

  it('keeps caller supplied headers and parameters', async () => {
    const command = new PutBucketPolicy({
      bucket: 'bucket-1',
      body: MINIMAL_POLICY,
      headers: { 'x-oss-meta-owner': 'sdk' },
      parameters: { versionId: 'v1' },
    })
    const serialized = await command.serialize(command.input)
    expect(headersOf(serialized)['x-oss-meta-owner']).toBe('sdk')
    expect(serialized.parameters).toEqual({ policy: '', versionId: 'v1' })
  })

  it('rejects a missing bucket', () => {
    const command = new PutBucketPolicy({ body: MINIMAL_POLICY })
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('rejects a missing policy body', () => {
    const command = new PutBucketPolicy({ bucket: 'bucket-1' })
    expect(() => command.serialize(command.input)).toThrow('missing required field, body')
  })
})

describe('PutBucketPolicy deserialize', () => {
  it('reads the common fields and drains the empty body', async () => {
    const command = new PutBucketPolicy({ bucket: 'bucket-1', body: MINIMAL_POLICY })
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

describe('GetBucketPolicy serialize', () => {
  it('sends a bodyless policy sub-resource GET with the empty-body MD5', async () => {
    const command = new GetBucketPolicy({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('GetBucketPolicy')
    expect(serialized.method).toBe('GET')
    expect(serialized.parameters).toEqual({ policy: '' })
    expect(headersOf(serialized)).toEqual({ 'Content-Type': 'application/xml', 'Content-MD5': EMPTY_BODY_MD5 })
  })

  it('rejects a missing bucket', () => {
    const command = new GetBucketPolicy({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })
})

describe('GetBucketPolicy deserialize', () => {
  it('returns the raw policy document unchanged', async () => {
    const command = new GetBucketPolicy({ bucket: 'bucket-1' })
    const result = await command.deserialize(output(ALLOW_POLICY))

    expect(result.body).toBe(ALLOW_POLICY)
    expect(result.statusCode).toBe(200)
    expect(result.requestId).toBe('req-1')
  })

  it('returns an empty string when the response has no body', async () => {
    const command = new GetBucketPolicy({ bucket: 'bucket-1' })
    const result = await command.deserialize(output(undefined))
    expect(result.body).toBe('')
  })
})

describe('DeleteBucketPolicy', () => {
  it('sends a bodyless DELETE with the policy sub-resource', async () => {
    const command = new DeleteBucketPolicy({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('DeleteBucketPolicy')
    expect(serialized.method).toBe('DELETE')
    expect(serialized.parameters).toEqual({ policy: '' })
    expect(headersOf(serialized)).toEqual({ 'Content-Type': 'application/xml', 'Content-MD5': EMPTY_BODY_MD5 })
  })

  it('rejects a missing bucket', () => {
    const command = new DeleteBucketPolicy({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('reads the common fields of a 204 and drains the body', async () => {
    const command = new DeleteBucketPolicy({ bucket: 'bucket-1' })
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

describe('GetBucketPolicyStatus serialize', () => {
  it('sends a bodyless policyStatus sub-resource GET', async () => {
    const command = new GetBucketPolicyStatus({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('GetBucketPolicyStatus')
    expect(serialized.method).toBe('GET')
    expect(serialized.parameters).toEqual({ policyStatus: '' })
    expect(headersOf(serialized)).toEqual({ 'Content-Type': 'application/xml', 'Content-MD5': EMPTY_BODY_MD5 })
  })

  it('rejects a missing bucket', () => {
    const command = new GetBucketPolicyStatus({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })
})

describe('GetBucketPolicyStatus deserialize', () => {
  it('reads IsPublic true', async () => {
    const command = new GetBucketPolicyStatus({ bucket: 'bucket-1' })
    const result = await command.deserialize(
      output('<PolicyStatus><IsPublic>true</IsPublic></PolicyStatus>'),
    )
    expect(result.policyStatus).toEqual({ isPublic: true })
  })

  it('reads IsPublic false', async () => {
    const command = new GetBucketPolicyStatus({ bucket: 'bucket-1' })
    const result = await command.deserialize(
      output('<PolicyStatus><IsPublic>false</IsPublic></PolicyStatus>'),
    )
    expect(result.policyStatus).toEqual({ isPublic: false })
  })

  it('rejects a body that is not a PolicyStatus', async () => {
    const command = new GetBucketPolicyStatus({ bucket: 'bucket-1' })
    await expect(
      command.deserialize(output('<Error><Code>NoSuchBucket</Code></Error>')),
    ).rejects.toThrow('expected element type <PolicyStatus> but have <Error>')
  })

  it('rejects a body that is not XML', async () => {
    const command = new GetBucketPolicyStatus({ bucket: 'bucket-1' })
    await expect(command.deserialize(output('not xml'))).rejects.toThrow(
      'the response body is not XML',
    )
  })
})
