// Demonstrates: Delete an agentic bucket's Block Public Access configuration.
import * as process from 'node:process'
import { DeleteAgenticBucketPublicAccessBlock } from '@alicloud/oss-v2/agentic'
import { bucket, createAgenticClient, report } from './SampleConfig.mjs'

const name = process.argv[2] ?? bucket()

try {
  const client = createAgenticClient()
  const result = await client.send(new DeleteAgenticBucketPublicAccessBlock({ bucket: name }))
  console.log('block public access deleted, requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
