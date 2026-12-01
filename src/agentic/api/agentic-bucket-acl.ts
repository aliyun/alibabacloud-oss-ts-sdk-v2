import type {
  GetAgenticBucketAclRequest,
  GetAgenticBucketAclResult,
  PutAgenticBucketAclRequest,
  PutAgenticBucketAclResult,
} from '../models/agentic-bucket-acl.js'
import {
  deserializeGetAgenticBucketAcl,
  deserializePutAgenticBucketAcl,
  serializeGetAgenticBucketAcl,
  serializePutAgenticBucketAcl,
} from '../transform/agentic-bucket-acl.js'
import type { Command, OperationInput, OperationOutput } from '../../types.js'

/** Sets the ACL of an agentic bucket. */
export class PutAgenticBucketAcl implements Command<PutAgenticBucketAclRequest, PutAgenticBucketAclResult> {
  readonly opName = 'PutAgenticBucketAcl'
  readonly input: PutAgenticBucketAclRequest

  constructor(input: PutAgenticBucketAclRequest) {
    this.input = input
  }

  serialize(input: PutAgenticBucketAclRequest): Promise<OperationInput> {
    return Promise.resolve(serializePutAgenticBucketAcl(input))
  }

  deserialize(output: OperationOutput): Promise<PutAgenticBucketAclResult> {
    return deserializePutAgenticBucketAcl(output)
  }
}

/** Reads the ACL and owner of an agentic bucket. */
export class GetAgenticBucketAcl implements Command<GetAgenticBucketAclRequest, GetAgenticBucketAclResult> {
  readonly opName = 'GetAgenticBucketAcl'
  readonly input: GetAgenticBucketAclRequest

  constructor(input: GetAgenticBucketAclRequest) {
    this.input = input
  }

  serialize(input: GetAgenticBucketAclRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetAgenticBucketAcl(input))
  }

  deserialize(output: OperationOutput): Promise<GetAgenticBucketAclResult> {
    return deserializeGetAgenticBucketAcl(output)
  }
}
