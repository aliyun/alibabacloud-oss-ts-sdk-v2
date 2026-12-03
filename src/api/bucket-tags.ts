import type {
  DeleteBucketTagsRequest,
  DeleteBucketTagsResult,
  GetBucketTagsRequest,
  GetBucketTagsResult,
  PutBucketTagsRequest,
  PutBucketTagsResult,
} from '../models/bucket-tags.js'
import {
  deserializeDeleteBucketTags,
  deserializeGetBucketTags,
  deserializePutBucketTags,
  serializeDeleteBucketTags,
  serializeGetBucketTags,
  serializePutBucketTags,
} from '../transform/bucket-tags.js'
import type { Command, OperationInput, OperationOutput } from '../types.js'

/** Adds tags to or modifies the existing tags of a bucket. */
export class PutBucketTags implements Command<PutBucketTagsRequest, PutBucketTagsResult> {
  readonly opName = 'PutBucketTags'
  readonly input: PutBucketTagsRequest

  constructor(input: PutBucketTagsRequest) {
    this.input = input
  }

  serialize(input: PutBucketTagsRequest): Promise<OperationInput> {
    return Promise.resolve(serializePutBucketTags(input))
  }

  deserialize(output: OperationOutput): Promise<PutBucketTagsResult> {
    return deserializePutBucketTags(output)
  }
}

/** Reads the tags of a bucket. */
export class GetBucketTags implements Command<GetBucketTagsRequest, GetBucketTagsResult> {
  readonly opName = 'GetBucketTags'
  readonly input: GetBucketTagsRequest

  constructor(input: GetBucketTagsRequest) {
    this.input = input
  }

  serialize(input: GetBucketTagsRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetBucketTags(input))
  }

  deserialize(output: OperationOutput): Promise<GetBucketTagsResult> {
    return deserializeGetBucketTags(output)
  }
}

/** Deletes all tags of a bucket. */
export class DeleteBucketTags implements Command<DeleteBucketTagsRequest, DeleteBucketTagsResult> {
  readonly opName = 'DeleteBucketTags'
  readonly input: DeleteBucketTagsRequest

  constructor(input: DeleteBucketTagsRequest) {
    this.input = input
  }

  serialize(input: DeleteBucketTagsRequest): Promise<OperationInput> {
    return Promise.resolve(serializeDeleteBucketTags(input))
  }

  deserialize(output: OperationOutput): Promise<DeleteBucketTagsResult> {
    return deserializeDeleteBucketTags(output)
  }
}
