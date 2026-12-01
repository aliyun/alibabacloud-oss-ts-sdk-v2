// Demonstrates: Read an agentic bucket's Block Public Access configuration.
import * as process from 'node:process'
import { GetAgenticBucketPublicAccessBlock } from '@alicloud/oss-v2/agentic'
import { bucket, createAgenticClient, report } from './SampleConfig.mjs'

const name = process.argv[2] ?? bucket()

try {
  const client = createAgenticClient()
  const result = await client.send(new GetAgenticBucketPublicAccessBlock({ bucket: name }))
  const configuration = result.publicAccessBlockConfiguration
  console.log('block public access: ' + (configuration?.blockPublicAccess ?? ''))
} catch (error) {
  report(error)
}
