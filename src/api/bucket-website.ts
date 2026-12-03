import type {
  DeleteBucketWebsiteRequest,
  DeleteBucketWebsiteResult,
  GetBucketWebsiteRequest,
  GetBucketWebsiteResult,
  PutBucketWebsiteRequest,
  PutBucketWebsiteResult,
} from '../models/bucket-website.js'
import {
  deserializeDeleteBucketWebsite,
  deserializeGetBucketWebsite,
  deserializePutBucketWebsite,
  serializeDeleteBucketWebsite,
  serializeGetBucketWebsite,
  serializePutBucketWebsite,
} from '../transform/bucket-website.js'
import type { Command, OperationInput, OperationOutput } from '../types.js'

/** Configures the static website hosting of a bucket. */
export class PutBucketWebsite
  implements Command<PutBucketWebsiteRequest, PutBucketWebsiteResult> {
  readonly opName = 'PutBucketWebsite'
  readonly input: PutBucketWebsiteRequest

  constructor(input: PutBucketWebsiteRequest) {
    this.input = input
  }

  serialize(input: PutBucketWebsiteRequest): Promise<OperationInput> {
    return Promise.resolve(serializePutBucketWebsite(input))
  }

  deserialize(output: OperationOutput): Promise<PutBucketWebsiteResult> {
    return deserializePutBucketWebsite(output)
  }
}

/** Queries the static website hosting configuration of a bucket. */
export class GetBucketWebsite
  implements Command<GetBucketWebsiteRequest, GetBucketWebsiteResult> {
  readonly opName = 'GetBucketWebsite'
  readonly input: GetBucketWebsiteRequest

  constructor(input: GetBucketWebsiteRequest) {
    this.input = input
  }

  serialize(input: GetBucketWebsiteRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetBucketWebsite(input))
  }

  deserialize(output: OperationOutput): Promise<GetBucketWebsiteResult> {
    return deserializeGetBucketWebsite(output)
  }
}

/** Removes the static website hosting configuration of a bucket. */
export class DeleteBucketWebsite
  implements Command<DeleteBucketWebsiteRequest, DeleteBucketWebsiteResult> {
  readonly opName = 'DeleteBucketWebsite'
  readonly input: DeleteBucketWebsiteRequest

  constructor(input: DeleteBucketWebsiteRequest) {
    this.input = input
  }

  serialize(input: DeleteBucketWebsiteRequest): Promise<OperationInput> {
    return Promise.resolve(serializeDeleteBucketWebsite(input))
  }

  deserialize(output: OperationOutput): Promise<DeleteBucketWebsiteResult> {
    return deserializeDeleteBucketWebsite(output)
  }
}
