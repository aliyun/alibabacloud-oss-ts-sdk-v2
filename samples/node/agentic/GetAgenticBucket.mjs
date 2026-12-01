// Demonstrates: Read an agentic bucket's information.
import * as process from 'node:process'
import { GetAgenticBucket } from '@alicloud/oss-v2/agentic'
import { bucket, createAgenticClient, report } from './SampleConfig.mjs'

const name = process.argv[2] ?? bucket()

try {
  const client = createAgenticClient()
  const result = await client.send(new GetAgenticBucket({ bucket: name }))
  const info = result.agenticBucketInfo
  console.log('name:       ' + (info?.name ?? ''))
  console.log('region:     ' + (info?.region ?? ''))
  console.log('status:     ' + (info?.status ?? ''))
  console.log('owner:      ' + (info?.owner ?? ''))
  console.log('acl:        ' + (info?.acl ?? ''))
  console.log('versioning: ' + (info?.versioning ?? ''))
} catch (error) {
  report(error)
}
