// Demonstrates: List the bucket spaces of an agentic bucket, following the continuation token.
import * as process from 'node:process'
import { ListBucketSpaces } from '@alicloud/oss-v2/agentic'
import { bucket, createAgenticClient, report } from './SampleConfig.mjs'

const name = process.argv[2] ?? bucket()
const prefix = process.argv[3]
const maxKeys = Number(process.argv[4] ?? '100')

try {
  const client = createAgenticClient()
  let continuationToken = undefined
  let page = 0

  do {
    const result = await client.send(new ListBucketSpaces({ bucket: name, prefix, maxKeys, continuationToken }))
    page += 1
    console.log('page ' + String(page) + ': ' + String(result.bucketSpaces?.length ?? 0) + ' spaces')
    for (const space of result.bucketSpaces ?? []) {
      console.log('  ' + space.name + '  ' + (space.location ?? '') + '  ' + (space.storageClass ?? ''))
    }
    continuationToken = result.isTruncated === true ? result.nextContinuationToken : undefined
  } while (continuationToken !== undefined)
} catch (error) {
  report(error)
}
