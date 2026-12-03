import type {
  GetBucketHttpsConfigRequest,
  GetBucketHttpsConfigResult,
  PutBucketHttpsConfigRequest,
  PutBucketHttpsConfigResult,
} from '../models/bucket-https-config.js'
import {
  deserializeGetBucketHttpsConfig,
  deserializePutBucketHttpsConfig,
  serializeGetBucketHttpsConfig,
  serializePutBucketHttpsConfig,
} from '../transform/bucket-https-config.js'
import type { Command, OperationInput, OperationOutput } from '../types.js'

/** Configures TLS version management for a bucket. */
export class PutBucketHttpsConfig
  implements Command<PutBucketHttpsConfigRequest, PutBucketHttpsConfigResult> {
  readonly opName = 'PutBucketHttpsConfig'
  readonly input: PutBucketHttpsConfigRequest

  constructor(input: PutBucketHttpsConfigRequest) {
    this.input = input
  }

  serialize(input: PutBucketHttpsConfigRequest): Promise<OperationInput> {
    return Promise.resolve(serializePutBucketHttpsConfig(input))
  }

  deserialize(output: OperationOutput): Promise<PutBucketHttpsConfigResult> {
    return deserializePutBucketHttpsConfig(output)
  }
}

/** Queries the TLS version and cipher suite configuration of a bucket. */
export class GetBucketHttpsConfig
  implements Command<GetBucketHttpsConfigRequest, GetBucketHttpsConfigResult> {
  readonly opName = 'GetBucketHttpsConfig'
  readonly input: GetBucketHttpsConfigRequest

  constructor(input: GetBucketHttpsConfigRequest) {
    this.input = input
  }

  serialize(input: GetBucketHttpsConfigRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetBucketHttpsConfig(input))
  }

  deserialize(output: OperationOutput): Promise<GetBucketHttpsConfigResult> {
    return deserializeGetBucketHttpsConfig(output)
  }
}
