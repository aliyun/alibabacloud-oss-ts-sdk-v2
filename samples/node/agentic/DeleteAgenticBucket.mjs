// Demonstrates: Delete an agentic bucket.
import * as process from 'node:process'
import { DeleteAgenticBucket } from '@alicloud/oss-v2/agentic'
import { bucket, createAgenticClient, report } from './SampleConfig.mjs'

const name = process.argv[2] ?? bucket()

try {
  const client = createAgenticClient()
  const result = await client.send(new DeleteAgenticBucket({ bucket: name }))
  console.log('deleted ' + name + ', requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
