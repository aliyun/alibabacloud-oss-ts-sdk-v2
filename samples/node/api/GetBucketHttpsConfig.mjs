// Demonstrates: Read the TLS version configuration of a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.GetBucketHttpsConfig({ bucket: bucket() }))
  const tls = result.httpsConfiguration?.tls
  console.log('TLS enabled: ' + String(tls?.enable) + ', versions: ' + String(tls?.tlsVersions))
} catch (error) {
  report(error)
}
