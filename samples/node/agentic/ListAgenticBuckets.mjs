// Demonstrates: List the account's agentic buckets, following the continuation token.
import * as process from 'node:process'
import { ListAgenticBuckets } from '@alicloud/oss-v2/agentic'
import { createAgenticClient, report } from './SampleConfig.mjs'

const maxKeys = Number(process.argv[2] ?? '100')

try {
  const client = createAgenticClient()
  let continuationToken = undefined
  let page = 0

  do {
    const result = await client.send(new ListAgenticBuckets({ maxKeys, continuationToken }))
    page += 1
    console.log('page ' + String(page) + ': ' + String(result.agenticBuckets?.length ?? 0) + ' buckets')
    for (const entry of result.agenticBuckets ?? []) {
      console.log('  ' + entry.name + '  ' + (entry.storageClass ?? '') + '  ' + (entry.createTime?.toISOString() ?? ''))
    }
    continuationToken = result.isTruncated === true ? result.nextContinuationToken : undefined
  } while (continuationToken !== undefined)
} catch (error) {
  report(error)
}
