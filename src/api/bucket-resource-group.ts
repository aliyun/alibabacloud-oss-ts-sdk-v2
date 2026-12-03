import type {
  GetBucketResourceGroupRequest,
  GetBucketResourceGroupResult,
  PutBucketResourceGroupRequest,
  PutBucketResourceGroupResult,
} from '../models/bucket-resource-group.js'
import {
  deserializeGetBucketResourceGroup,
  deserializePutBucketResourceGroup,
  serializeGetBucketResourceGroup,
  serializePutBucketResourceGroup,
} from '../transform/bucket-resource-group.js'
import type { Command, OperationInput, OperationOutput } from '../types.js'

/** Modifies the ID of the resource group to which a bucket belongs. */
export class PutBucketResourceGroup
  implements Command<PutBucketResourceGroupRequest, PutBucketResourceGroupResult> {
  readonly opName = 'PutBucketResourceGroup'
  readonly input: PutBucketResourceGroupRequest

  constructor(input: PutBucketResourceGroupRequest) {
    this.input = input
  }

  serialize(input: PutBucketResourceGroupRequest): Promise<OperationInput> {
    return Promise.resolve(serializePutBucketResourceGroup(input))
  }

  deserialize(output: OperationOutput): Promise<PutBucketResourceGroupResult> {
    return deserializePutBucketResourceGroup(output)
  }
}

/** Queries the ID of the resource group to which a bucket belongs. */
export class GetBucketResourceGroup
  implements Command<GetBucketResourceGroupRequest, GetBucketResourceGroupResult> {
  readonly opName = 'GetBucketResourceGroup'
  readonly input: GetBucketResourceGroupRequest

  constructor(input: GetBucketResourceGroupRequest) {
    this.input = input
  }

  serialize(input: GetBucketResourceGroupRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetBucketResourceGroup(input))
  }

  deserialize(output: OperationOutput): Promise<GetBucketResourceGroupResult> {
    return deserializeGetBucketResourceGroup(output)
  }
}
