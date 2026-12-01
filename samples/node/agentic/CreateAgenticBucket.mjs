// Demonstrates: Create an agentic bucket.
import * as process from 'node:process'
import { CreateAgenticBucket } from '@alicloud/oss-v2/agentic'
import { bucket, createAgenticClient, report } from './SampleConfig.mjs'

const name = process.argv[2] ?? bucket()
const storageClass = process.argv[3] ?? 'Standard'
const dataRedundancyType = process.argv[4] ?? 'LRS'

try {
  const client = createAgenticClient()
  const result = await client.send(
    new CreateAgenticBucket({
      bucket: name,
      createAgenticBucketConfiguration: { storageClass, dataRedundancyType },
    }),
  )
  console.log('created ' + name + ', requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
