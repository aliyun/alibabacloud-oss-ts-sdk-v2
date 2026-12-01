// Demonstrates: Set an agentic bucket's server-side encryption rule.
import * as process from 'node:process'
import { PutAgenticBucketEncryption } from '@alicloud/oss-v2/agentic'
import { bucket, createAgenticClient, report } from './SampleConfig.mjs'

const name = process.argv[2] ?? bucket()
const sseAlgorithm = process.argv[3] ?? 'AES256'
const kmsMasterKeyId = process.argv[4]

const serverSideEncryptionRule = { sseAlgorithm }
if (kmsMasterKeyId !== undefined) serverSideEncryptionRule.kmsMasterKeyId = kmsMasterKeyId

try {
  const client = createAgenticClient()
  const result = await client.send(
    new PutAgenticBucketEncryption({ bucket: name, serverSideEncryptionRule }),
  )
  console.log('encryption set to ' + sseAlgorithm + ', requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
