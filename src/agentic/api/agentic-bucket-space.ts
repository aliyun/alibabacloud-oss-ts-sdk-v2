import type { ListBucketSpacesRequest, ListBucketSpacesResult } from '../models/agentic-bucket-space.js'
import { deserializeListBucketSpaces, serializeListBucketSpaces } from '../transform/agentic-bucket-space.js'
import type { Command, OperationInput, OperationOutput } from '../../types.js'

/** Lists the bucket spaces in an agentic bucket. */
export class ListBucketSpaces implements Command<ListBucketSpacesRequest, ListBucketSpacesResult> {
  readonly opName = 'ListBucketSpaces'
  readonly input: ListBucketSpacesRequest

  constructor(input: ListBucketSpacesRequest) {
    this.input = input
  }

  serialize(input: ListBucketSpacesRequest): Promise<OperationInput> {
    return Promise.resolve(serializeListBucketSpaces(input))
  }

  deserialize(output: OperationOutput): Promise<ListBucketSpacesResult> {
    return deserializeListBucketSpaces(output)
  }
}
