// Demonstrates: Set an agentic bucket's ACL.
import * as process from 'node:process'
import { PutAgenticBucketAcl } from '@alicloud/oss-v2/agentic'
import { bucket, createAgenticClient, report } from './SampleConfig.mjs'

const name = process.argv[2] ?? bucket()
const acl = process.argv[3] ?? 'private'

try {
  const client = createAgenticClient()
  const result = await client.send(new PutAgenticBucketAcl({ bucket: name, acl }))
  console.log('acl set to ' + acl + ', requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
