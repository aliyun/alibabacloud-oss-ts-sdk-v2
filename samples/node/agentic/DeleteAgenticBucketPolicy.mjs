// Demonstrates: Delete an agentic bucket's policy.
import * as process from 'node:process'
import { DeleteAgenticBucketPolicy } from '@alicloud/oss-v2/agentic'
import { bucket, createAgenticClient, report } from './SampleConfig.mjs'

const name = process.argv[2] ?? bucket()

try {
  const client = createAgenticClient()
  const result = await client.send(new DeleteAgenticBucketPolicy({ bucket: name }))
  console.log('policy deleted, requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
