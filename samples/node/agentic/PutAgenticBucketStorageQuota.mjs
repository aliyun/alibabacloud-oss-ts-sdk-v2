// Demonstrates: Set the default storage quota for new bucket spaces.
import * as process from 'node:process'
import { PutAgenticBucketStorageQuota } from '@alicloud/oss-v2/agentic'
import { bucket, createAgenticClient, report } from './SampleConfig.mjs'

const name = process.argv[2] ?? bucket()
const storageQuota = Number(process.argv[3] ?? 10737418240)
const mode = process.argv[4] ?? 'Strict'

try {
  const client = createAgenticClient()
  const result = await client.send(
    new PutAgenticBucketStorageQuota({ bucket: name, quotaConfiguration: { storageQuota, mode } }),
  )
  console.log('storage quota set to ' + storageQuota + ' bytes (' + mode + '), requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
