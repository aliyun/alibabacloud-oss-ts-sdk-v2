// Demonstrates: Read the default storage quota for new bucket spaces.
import * as process from 'node:process'
import { GetAgenticBucketStorageQuota } from '@alicloud/oss-v2/agentic'
import { bucket, createAgenticClient, report } from './SampleConfig.mjs'

const name = process.argv[2] ?? bucket()

try {
  const client = createAgenticClient()
  const result = await client.send(new GetAgenticBucketStorageQuota({ bucket: name }))
  const configuration = result.quotaConfiguration
  console.log('storage quota:  ' + (configuration?.storageQuota ?? ''))
  console.log('mode:           ' + (configuration?.mode ?? ''))
  console.log('current usage:  ' + (configuration?.currentUsage ?? ''))
} catch (error) {
  report(error)
}
