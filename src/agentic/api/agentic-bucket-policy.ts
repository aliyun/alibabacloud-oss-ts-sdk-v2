import type {
  DeleteAgenticBucketPolicyRequest,
  DeleteAgenticBucketPolicyResult,
  GetAgenticBucketPolicyRequest,
  GetAgenticBucketPolicyResult,
  PutAgenticBucketPolicyRequest,
  PutAgenticBucketPolicyResult,
} from '../models/agentic-bucket-policy.js'
import {
  deserializeDeleteAgenticBucketPolicy,
  deserializeGetAgenticBucketPolicy,
  deserializePutAgenticBucketPolicy,
  serializeDeleteAgenticBucketPolicy,
  serializeGetAgenticBucketPolicy,
  serializePutAgenticBucketPolicy,
} from '../transform/agentic-bucket-policy.js'
import type { Command, OperationInput, OperationOutput } from '../../types.js'

/** Sets the policy of an agentic bucket. */
export class PutAgenticBucketPolicy
  implements Command<PutAgenticBucketPolicyRequest, PutAgenticBucketPolicyResult> {
  readonly opName = 'PutAgenticBucketPolicy'
  readonly input: PutAgenticBucketPolicyRequest

  constructor(input: PutAgenticBucketPolicyRequest) {
    this.input = input
  }

  serialize(input: PutAgenticBucketPolicyRequest): Promise<OperationInput> {
    return Promise.resolve(serializePutAgenticBucketPolicy(input))
  }

  deserialize(output: OperationOutput): Promise<PutAgenticBucketPolicyResult> {
    return deserializePutAgenticBucketPolicy(output)
  }
}

/** Reads the policy of an agentic bucket. */
export class GetAgenticBucketPolicy
  implements Command<GetAgenticBucketPolicyRequest, GetAgenticBucketPolicyResult> {
  readonly opName = 'GetAgenticBucketPolicy'
  readonly input: GetAgenticBucketPolicyRequest

  constructor(input: GetAgenticBucketPolicyRequest) {
    this.input = input
  }

  serialize(input: GetAgenticBucketPolicyRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetAgenticBucketPolicy(input))
  }

  deserialize(output: OperationOutput): Promise<GetAgenticBucketPolicyResult> {
    return deserializeGetAgenticBucketPolicy(output)
  }
}

/** Deletes the policy of an agentic bucket. */
export class DeleteAgenticBucketPolicy
  implements Command<DeleteAgenticBucketPolicyRequest, DeleteAgenticBucketPolicyResult> {
  readonly opName = 'DeleteAgenticBucketPolicy'
  readonly input: DeleteAgenticBucketPolicyRequest

  constructor(input: DeleteAgenticBucketPolicyRequest) {
    this.input = input
  }

  serialize(input: DeleteAgenticBucketPolicyRequest): Promise<OperationInput> {
    return Promise.resolve(serializeDeleteAgenticBucketPolicy(input))
  }

  deserialize(output: OperationOutput): Promise<DeleteAgenticBucketPolicyResult> {
    return deserializeDeleteAgenticBucketPolicy(output)
  }
}
