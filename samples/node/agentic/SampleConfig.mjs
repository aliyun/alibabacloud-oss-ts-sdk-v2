import * as process from 'node:process'
import { AgenticBucketClient } from '@alicloud/oss-v2/agentic'
import { EnvironmentVariableCredentialsProvider } from '@alicloud/oss-v2/node'

export { bucket, report } from '../SampleConfig.mjs'

function required(name) {
  const value = process.env[name] ?? ''
  if (value.length === 0) {
    console.error('missing environment variable: ' + name)
    process.exit(2)
  }
  return value
}

// The agentic clients expand every short bucket name from OSS_ACCOUNT_ID and OSS_REGION.
function config() {
  return {
    region: required('OSS_REGION'),
    endpoint: process.env['OSS_ENDPOINT'],
    accountId: required('OSS_ACCOUNT_ID'),
    credentialsProvider: new EnvironmentVariableCredentialsProvider(),
  }
}

export function createAgenticClient() {
  return new AgenticBucketClient(config())
}
