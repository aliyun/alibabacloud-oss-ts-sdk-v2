// Demonstrates: Set an agentic bucket's versioning state.
import * as process from 'node:process'
import { PutAgenticBucketVersioning } from '@alicloud/oss-v2/agentic'
import { bucket, createAgenticClient, report } from './SampleConfig.mjs'

const name = process.argv[2] ?? bucket()
const status = process.argv[3] ?? 'Enabled'

try {
  const client = createAgenticClient()
  const result = await client.send(
    new PutAgenticBucketVersioning({ bucket: name, versioningConfiguration: { status } }),
  )
  console.log('versioning set to ' + status + ', requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
