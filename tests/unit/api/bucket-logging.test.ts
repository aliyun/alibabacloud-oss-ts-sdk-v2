import { describe, expect, it } from 'vitest'
import {
  DeleteBucketLogging,
  GetBucketLogging,
  PutBucketLogging,
} from '../../../src/api/bucket-logging.js'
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

const STATUS_BODY =
  XML_DECLARATION +
  '<BucketLoggingStatus><LoggingEnabled>' +
  '<TargetBucket>TargetBucket</TargetBucket><TargetPrefix>TargetPrefix</TargetPrefix>' +
  '</LoggingEnabled></BucketLoggingStatus>'

describe('PutBucketLogging serialize', () => {
  it('writes the logging configuration with the logging sub-resource and body MD5', async () => {
    const command = new PutBucketLogging({
      bucket: 'bucket-1',
      bucketLoggingStatus: {
        loggingEnabled: { targetBucket: 'TargetBucket', targetPrefix: 'TargetPrefix' },
      },
    })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('PutBucketLogging')
    expect(serialized.method).toBe('PUT')
    expect(serialized.bucket).toBe('bucket-1')
    expect(serialized.parameters).toEqual({ logging: '' })
    expect(serialized.body).toBe(
      XML_DECLARATION +
        '<BucketLoggingStatus><LoggingEnabled>' +
        '<TargetBucket>TargetBucket</TargetBucket><TargetPrefix>TargetPrefix</TargetPrefix>' +
        '</LoggingEnabled></BucketLoggingStatus>',
    )
    expect(headersOf(serialized)['Content-Type']).toBe('application/xml')
    expect(headersOf(serialized)['Content-MD5']).toBe('unJGBlOp2clJwptXT4+I+Q==')
  })

  it('places LoggingRole after TargetPrefix', async () => {
    const command = new PutBucketLogging({
      bucket: 'bucket-1',
      bucketLoggingStatus: {
        loggingEnabled: {
          targetBucket: 'TargetBucket',
          targetPrefix: 'TargetPrefix',
          loggingRole: 'AliyunOSSLoggingDefaultRole',
        },
      },
    })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(
      XML_DECLARATION +
        '<BucketLoggingStatus><LoggingEnabled>' +
        '<TargetBucket>TargetBucket</TargetBucket><TargetPrefix>TargetPrefix</TargetPrefix>' +
        '<LoggingRole>AliyunOSSLoggingDefaultRole</LoggingRole>' +
        '</LoggingEnabled></BucketLoggingStatus>',
    )
    expect(headersOf(serialized)['Content-MD5']).toBe('43eVFocKCOiV+VtyTbi46g==')
  })

  it('emits an empty status root, which disables logging', async () => {
    const command = new PutBucketLogging({ bucket: 'bucket-1', bucketLoggingStatus: {} })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(XML_DECLARATION + '<BucketLoggingStatus/>')
    expect(headersOf(serialized)['Content-MD5']).toBe('p1975//u3pV55yUIy0vJdA==')
  })

  it('rejects a missing bucket', () => {
    const command = new PutBucketLogging({ bucketLoggingStatus: {} })
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('rejects a missing logging configuration', () => {
    const command = new PutBucketLogging({ bucket: 'bucket-1' })
    expect(() => command.serialize(command.input)).toThrow(
      'missing required field, bucketLoggingStatus',
    )
  })
})

describe('PutBucketLogging deserialize', () => {
  it('reads the common fields and drains the empty body', async () => {
    const command = new PutBucketLogging({ bucket: 'bucket-1', bucketLoggingStatus: {} })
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

describe('GetBucketLogging serialize', () => {
  it('sends a bodyless logging sub-resource GET with the empty-body MD5', async () => {
    const command = new GetBucketLogging({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('GetBucketLogging')
    expect(serialized.method).toBe('GET')
    expect(serialized.parameters).toEqual({ logging: '' })
    expect(headersOf(serialized)).toEqual({
      'Content-Type': 'application/xml',
      'Content-MD5': EMPTY_BODY_MD5,
    })
  })

  it('rejects a missing bucket', () => {
    const command = new GetBucketLogging({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })
})

describe('GetBucketLogging deserialize', () => {
  it('reads the enabled logging configuration', async () => {
    const command = new GetBucketLogging({ bucket: 'bucket-1' })
    const result = await command.deserialize(output(STATUS_BODY))

    expect(result.bucketLoggingStatus).toEqual({
      loggingEnabled: {
        targetBucket: 'TargetBucket',
        targetPrefix: 'TargetPrefix',
        loggingRole: undefined,
      },
    })
    expect(result.statusCode).toBe(200)
    expect(result.requestId).toBe('req-1')
  })

  it('reads the logging role when present', async () => {
    const command = new GetBucketLogging({ bucket: 'bucket-1' })
    const result = await command.deserialize(
      output(
        '<BucketLoggingStatus><LoggingEnabled>' +
          '<TargetBucket>b</TargetBucket><TargetPrefix>p/</TargetPrefix>' +
          '<LoggingRole>role-1</LoggingRole>' +
          '</LoggingEnabled></BucketLoggingStatus>',
      ),
    )
    expect(result.bucketLoggingStatus?.loggingEnabled).toEqual({
      targetBucket: 'b',
      targetPrefix: 'p/',
      loggingRole: 'role-1',
    })
  })

  it('reports an empty status as logging disabled', async () => {
    const command = new GetBucketLogging({ bucket: 'bucket-1' })
    const result = await command.deserialize(output('<BucketLoggingStatus></BucketLoggingStatus>'))
    expect(result.bucketLoggingStatus).toEqual({})
  })

  it('rejects a body that is not a BucketLoggingStatus', async () => {
    const command = new GetBucketLogging({ bucket: 'bucket-1' })
    await expect(command.deserialize(output('<Error><Code>NoSuchBucket</Code></Error>'))).rejects.toThrow(
      'expected element type <BucketLoggingStatus> but have <Error>',
    )
  })
})

describe('DeleteBucketLogging', () => {
  it('sends a bodyless DELETE with the logging sub-resource', async () => {
    const command = new DeleteBucketLogging({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('DeleteBucketLogging')
    expect(serialized.method).toBe('DELETE')
    expect(serialized.parameters).toEqual({ logging: '' })
    expect(headersOf(serialized)).toEqual({
      'Content-Type': 'application/xml',
      'Content-MD5': EMPTY_BODY_MD5,
    })
  })

  it('rejects a missing bucket', () => {
    const command = new DeleteBucketLogging({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('reads the common fields of a 204 and drains the body', async () => {
    const command = new DeleteBucketLogging({ bucket: 'bucket-1' })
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
