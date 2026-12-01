// Demonstrates: Delete the default storage quota for new bucket spaces.
import * as process from 'node:process'
import { DeleteAgenticBucketStorageQuota } from '@alicloud/oss-v2/agentic'
import { bucket, createAgenticClient, report } from './SampleConfig.mjs'

const name = process.argv[2] ?? bucket()

try {
  const client = createAgenticClient()
  const result = await client.send(new DeleteAgenticBucketStorageQuota({ bucket: name }))
  console.log('storage quota deleted, requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
