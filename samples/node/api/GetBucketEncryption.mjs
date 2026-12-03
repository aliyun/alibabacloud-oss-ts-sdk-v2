// Demonstrates: Read the encryption rules of a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.GetBucketEncryption({ bucket: bucket() }))
  const apply = result.serverSideEncryptionRule?.applyServerSideEncryptionByDefault
  console.log('sse algorithm: ' + String(apply?.sseAlgorithm))
  console.log('data encryption: ' + String(apply?.kmsDataEncryption))
  console.log('kms key id: ' + String(apply?.kmsMasterKeyId))
} catch (error) {
  report(error)
}
