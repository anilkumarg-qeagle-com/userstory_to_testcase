import { expect } from 'chai'
import { buildPrompt } from '../../backend/src/prompt'
import { GenerateRequestSchema } from '../../backend/src/schemas'

const existingRequest = {
  storyTitle: 'Create a profile',
  acceptanceCriteria: 'A profile can be created.',
  description: 'Profile creation',
  additionalInfo: 'Type: Story'
}

describe('buildPrompt', () => {
  it('includes a populated summary in its own section', () => {
    const request = GenerateRequestSchema.parse({
      ...existingRequest,
      summary: 'Profile setup overview'
    })

    expect(buildPrompt(request)).to.include('Summary:\nProfile setup overview')
  })

  it('omits empty summaries and preserves existing prompt sections', () => {
    const request = GenerateRequestSchema.parse({
      ...existingRequest,
      summary: ''
    })
    const prompt = buildPrompt(request)

    expect(prompt).not.to.include('Summary:')
    expect(prompt).to.include('Story Title: Create a profile')
    expect(prompt).to.include('Acceptance Criteria:\nA profile can be created.')
    expect(prompt).to.include('Description:\nProfile creation')
    expect(prompt).to.include('Additional Information:\nType: Story')
  })

  it('keeps the existing prompt when callers omit summary', () => {
    const prompt = buildPrompt(GenerateRequestSchema.parse(existingRequest))

    expect(prompt).not.to.include('Summary:')
    expect(prompt).to.include('Story Title: Create a profile')
  })
})
