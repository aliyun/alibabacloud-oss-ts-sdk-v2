// Demonstrates: Set an agentic bucket's policy from a JSON argument.
import * as process from 'node:process'
import { PutAgenticBucketPolicy } from '@alicloud/oss-v2/agentic'
import { bucket, createAgenticClient, report } from './SampleConfig.mjs'

const name = process.argv[2] ?? bucket()
const policy = process.argv[3]

if (policy === undefined) {
  console.error('usage: node PutAgenticBucketPolicy.mjs <bucket> <policy-json>')
  process.exit(2)
}

try {
  const client = createAgenticClient()
  const result = await client.send(new PutAgenticBucketPolicy({ bucket: name, body: policy }))
  console.log('policy set, requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
