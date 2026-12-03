import type {
  DeleteBucketPolicyRequest,
  DeleteBucketPolicyResult,
  GetBucketPolicyRequest,
  GetBucketPolicyResult,
  GetBucketPolicyStatusRequest,
  GetBucketPolicyStatusResult,
  PutBucketPolicyRequest,
  PutBucketPolicyResult,
} from '../models/bucket-policy.js'
import {
  deserializeDeleteBucketPolicy,
  deserializeGetBucketPolicy,
  deserializeGetBucketPolicyStatus,
  deserializePutBucketPolicy,
  serializeDeleteBucketPolicy,
  serializeGetBucketPolicy,
  serializeGetBucketPolicyStatus,
  serializePutBucketPolicy,
} from '../transform/bucket-policy.js'
import type { Command, OperationInput, OperationOutput } from '../types.js'

/** Configures the policy of a bucket. */
export class PutBucketPolicy implements Command<PutBucketPolicyRequest, PutBucketPolicyResult> {
  readonly opName = 'PutBucketPolicy'
  readonly input: PutBucketPolicyRequest

  constructor(input: PutBucketPolicyRequest) {
    this.input = input
  }

  serialize(input: PutBucketPolicyRequest): Promise<OperationInput> {
    return Promise.resolve(serializePutBucketPolicy(input))
  }

  deserialize(output: OperationOutput): Promise<PutBucketPolicyResult> {
    return deserializePutBucketPolicy(output)
  }
}

/** Reads the policy of a bucket. */
export class GetBucketPolicy implements Command<GetBucketPolicyRequest, GetBucketPolicyResult> {
  readonly opName = 'GetBucketPolicy'
  readonly input: GetBucketPolicyRequest

  constructor(input: GetBucketPolicyRequest) {
    this.input = input
  }

  serialize(input: GetBucketPolicyRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetBucketPolicy(input))
  }

  deserialize(output: OperationOutput): Promise<GetBucketPolicyResult> {
    return deserializeGetBucketPolicy(output)
  }
}

/** Deletes the policy of a bucket. */
export class DeleteBucketPolicy implements Command<DeleteBucketPolicyRequest, DeleteBucketPolicyResult> {
  readonly opName = 'DeleteBucketPolicy'
  readonly input: DeleteBucketPolicyRequest

  constructor(input: DeleteBucketPolicyRequest) {
    this.input = input
  }

  serialize(input: DeleteBucketPolicyRequest): Promise<OperationInput> {
    return Promise.resolve(serializeDeleteBucketPolicy(input))
  }

  deserialize(output: OperationOutput): Promise<DeleteBucketPolicyResult> {
    return deserializeDeleteBucketPolicy(output)
  }
}

/** Checks whether the current bucket policy allows public access. */
export class GetBucketPolicyStatus
  implements Command<GetBucketPolicyStatusRequest, GetBucketPolicyStatusResult> {
  readonly opName = 'GetBucketPolicyStatus'
  readonly input: GetBucketPolicyStatusRequest

  constructor(input: GetBucketPolicyStatusRequest) {
    this.input = input
  }

  serialize(input: GetBucketPolicyStatusRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetBucketPolicyStatus(input))
  }

  deserialize(output: OperationOutput): Promise<GetBucketPolicyStatusResult> {
    return deserializeGetBucketPolicyStatus(output)
  }
}
