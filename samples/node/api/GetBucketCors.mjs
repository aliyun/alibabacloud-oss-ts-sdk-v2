// Demonstrates: Read the cross-origin resource sharing (CORS) rules of a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.GetBucketCors({ bucket: bucket() }))
  const config = result.corsConfiguration
  for (const rule of config?.corsRules ?? []) {
    console.log(
      'origins: ' +
        (rule.allowedOrigins ?? []).join(', ') +
        '; methods: ' +
        (rule.allowedMethods ?? []).join(', ') +
        '; maxAgeSeconds: ' +
        String(rule.maxAgeSeconds),
    )
  }
  console.log('responseVary: ' + String(config?.responseVary))
} catch (error) {
  report(error)
}
