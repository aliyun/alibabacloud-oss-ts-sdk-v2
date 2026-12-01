// Demonstrates: Read an agentic bucket's server-side encryption rule.
import * as process from 'node:process'
import { GetAgenticBucketEncryption } from '@alicloud/oss-v2/agentic'
import { bucket, createAgenticClient, report } from './SampleConfig.mjs'

const name = process.argv[2] ?? bucket()

try {
  const client = createAgenticClient()
  const result = await client.send(new GetAgenticBucketEncryption({ bucket: name }))
  const rule = result.serverSideEncryptionRule
  console.log('algorithm: ' + (rule?.sseAlgorithm ?? ''))
  console.log('kms key:   ' + (rule?.kmsMasterKeyId ?? ''))
} catch (error) {
  report(error)
}
