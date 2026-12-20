import { expect } from 'chai'
import { GenerateRequestSchema } from '../../backend/src/schemas'

const existingRequest = {
  storyTitle: 'Create a profile',
  acceptanceCriteria: 'A profile can be created.',
  description: 'Profile creation',
  additionalInfo: ''
}

describe('GenerateRequestSchema', () => {
  it('continues to accept requests that omit summary', () => {
    const result = GenerateRequestSchema.safeParse(existingRequest)

    expect(result.success).to.equal(true)
  })

  it('retains a supplied summary as an optional request field', () => {
    const result = GenerateRequestSchema.parse({
      ...existingRequest,
      summary: 'Profile setup overview'
    })

    expect(result).to.have.property('summary', 'Profile setup overview')
  })
})
