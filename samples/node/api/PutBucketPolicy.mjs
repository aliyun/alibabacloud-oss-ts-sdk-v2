// Demonstrates: Attach a bucket policy that grants public read access.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const name = bucket()
  const policy =
    '{"Version":"1","Statement":[{"Effect":"Allow","Action":["oss:GetObject"],' +
    '"Resource":["acs:oss:*:*:' +
    name +
    '/*"],"Principal":["*"]}]}'
  const result = await createClient().send(new oss.PutBucketPolicy({ bucket: name, body: policy }))
  console.log('bucket policy set, requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
