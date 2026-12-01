// Demonstrates: Set an agentic bucket's Block Public Access configuration.
import * as process from 'node:process'
import { PutAgenticBucketPublicAccessBlock } from '@alicloud/oss-v2/agentic'
import { bucket, createAgenticClient, report } from './SampleConfig.mjs'

const name = process.argv[2] ?? bucket()
const blockPublicAccess = process.argv[3] === undefined ? true : process.argv[3] === 'true'

try {
  const client = createAgenticClient()
  const result = await client.send(
    new PutAgenticBucketPublicAccessBlock({
      bucket: name,
      publicAccessBlockConfiguration: { blockPublicAccess },
    }),
  )
  console.log('block public access set to ' + blockPublicAccess + ', requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
