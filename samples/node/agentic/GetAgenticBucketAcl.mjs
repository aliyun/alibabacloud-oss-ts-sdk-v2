// Demonstrates: Read an agentic bucket's ACL and owner.
import * as process from 'node:process'
import { GetAgenticBucketAcl } from '@alicloud/oss-v2/agentic'
import { bucket, createAgenticClient, report } from './SampleConfig.mjs'

const name = process.argv[2] ?? bucket()

try {
  const client = createAgenticClient()
  const result = await client.send(new GetAgenticBucketAcl({ bucket: name }))
  console.log('acl:   ' + (result.acl ?? ''))
  console.log('owner: ' + (result.owner?.id ?? ''))
} catch (error) {
  report(error)
}
