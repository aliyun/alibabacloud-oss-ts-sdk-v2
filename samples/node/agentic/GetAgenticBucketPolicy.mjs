// Demonstrates: Read an agentic bucket's policy.
import * as process from 'node:process'
import { GetAgenticBucketPolicy } from '@alicloud/oss-v2/agentic'
import { bucket, createAgenticClient, report } from './SampleConfig.mjs'

const name = process.argv[2] ?? bucket()

try {
  const client = createAgenticClient()
  const result = await client.send(new GetAgenticBucketPolicy({ bucket: name }))
  console.log('policy: ' + result.policy)
} catch (error) {
  report(error)
}
