// Demonstrates: Read an agentic bucket's versioning state.
import * as process from 'node:process'
import { GetAgenticBucketVersioning } from '@alicloud/oss-v2/agentic'
import { bucket, createAgenticClient, report } from './SampleConfig.mjs'

const name = process.argv[2] ?? bucket()

try {
  const client = createAgenticClient()
  const result = await client.send(new GetAgenticBucketVersioning({ bucket: name }))
  console.log('versioning: ' + (result.versioningConfiguration?.status ?? ''))
} catch (error) {
  report(error)
}
