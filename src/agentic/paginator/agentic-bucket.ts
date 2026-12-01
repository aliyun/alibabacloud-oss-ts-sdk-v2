import type { ListAgenticBucketsRequest, ListAgenticBucketsResult } from '../models/agentic-bucket.js'
import { ListAgenticBuckets } from '../api/agentic-bucket.js'
import type { OperationOptions, Paginator, PaginatorClient, PaginatorOptions } from '../../types.js'
import { shallowClone } from '../../utils/record.js'

/** Iterates every agentic bucket owned by the account, following the continuation cursor. */
export class ListAgenticBucketsPaginator implements Paginator<ListAgenticBucketsResult> {
  readonly input: ListAgenticBucketsRequest
  private readonly options?: PaginatorOptions

  constructor(input: ListAgenticBucketsRequest, options?: PaginatorOptions) {
    this.input = input
    this.options = options
  }

  async *pages(client: PaginatorClient, options?: OperationOptions): AsyncGenerator<ListAgenticBucketsResult> {
    const req = shallowClone(this.input)
    if (this.options?.limit !== undefined) req.maxKeys = this.options.limit
    for (;;) {
      const result = await client.send(new ListAgenticBuckets(req), options)
      yield result
      if (result.isTruncated !== true) return
      req.continuationToken = result.nextContinuationToken
    }
  }
}
