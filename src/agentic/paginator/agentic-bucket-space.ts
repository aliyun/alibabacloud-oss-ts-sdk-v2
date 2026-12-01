import type { ListBucketSpacesRequest, ListBucketSpacesResult } from '../models/agentic-bucket-space.js'
import { ListBucketSpaces } from '../api/agentic-bucket-space.js'
import type { OperationOptions, Paginator, PaginatorClient, PaginatorOptions } from '../../types.js'
import { shallowClone } from '../../utils/record.js'

/** Iterates every bucket space in an agentic bucket, following the continuation cursor. */
export class ListBucketSpacesPaginator implements Paginator<ListBucketSpacesResult> {
  readonly input: ListBucketSpacesRequest
  private readonly options?: PaginatorOptions

  constructor(input: ListBucketSpacesRequest, options?: PaginatorOptions) {
    this.input = input
    this.options = options
  }

  async *pages(client: PaginatorClient, options?: OperationOptions): AsyncGenerator<ListBucketSpacesResult> {
    const req = shallowClone(this.input)
    if (this.options?.limit !== undefined) req.maxKeys = this.options.limit
    for (;;) {
      const result = await client.send(new ListBucketSpaces(req), options)
      yield result
      if (result.isTruncated !== true) return
      req.continuationToken = result.nextContinuationToken
    }
  }
}
