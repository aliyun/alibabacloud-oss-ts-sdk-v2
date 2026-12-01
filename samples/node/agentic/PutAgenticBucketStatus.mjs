// Demonstrates: Enable or disable an agentic bucket.
import * as process from 'node:process'
import { PutAgenticBucketStatus } from '@alicloud/oss-v2/agentic'
import { bucket, createAgenticClient, report } from './SampleConfig.mjs'

const name = process.argv[2] ?? bucket()
const status = process.argv[3] ?? 'Enabled'

try {
  const client = createAgenticClient()
  const result = await client.send(
    new PutAgenticBucketStatus({ bucket: name, agenticBucketStatus: { status } }),
  )
  console.log('status set to ' + status + ', requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
