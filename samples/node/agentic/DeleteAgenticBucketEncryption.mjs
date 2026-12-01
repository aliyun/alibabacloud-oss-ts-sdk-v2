// Demonstrates: Delete an agentic bucket's server-side encryption rule.
import * as process from 'node:process'
import { DeleteAgenticBucketEncryption } from '@alicloud/oss-v2/agentic'
import { bucket, createAgenticClient, report } from './SampleConfig.mjs'

const name = process.argv[2] ?? bucket()

try {
  const client = createAgenticClient()
  const result = await client.send(new DeleteAgenticBucketEncryption({ bucket: name }))
  console.log('encryption rule deleted, requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
