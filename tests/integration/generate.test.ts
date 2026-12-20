import express from 'express'
import { expect } from 'chai'
import request from 'supertest'
import { GroqClient } from '../../backend/src/llm/groqClient'
import { generateRouter } from '../../backend/src/routes/generate'

const app = express()
app.use(express.json())
app.use('/api/generate-tests', generateRouter)

const originalGenerateTests = GroqClient.prototype.generateTests
let capturedPrompt = ''

describe('POST /api/generate-tests', () => {
  beforeEach(() => {
    capturedPrompt = ''
    GroqClient.prototype.generateTests = async (_systemPrompt, userPrompt) => {
      capturedPrompt = userPrompt
      return {
        content: JSON.stringify({
          cases: [],
          promptTokens: 2,
          completionTokens: 3
        }),
        model: 'test-model',
        promptTokens: 2,
        completionTokens: 3
      }
    }
  })

  afterEach(() => {
    GroqClient.prototype.generateTests = originalGenerateTests
  })

  it('includes a supplied summary in the prompt and returns generated cases', async () => {
    const response = await request(app)
      .post('/api/generate-tests')
      .send({
        storyTitle: 'Create a profile',
        acceptanceCriteria: 'A profile can be created.',
        summary: 'Profile setup overview'
      })

    expect(response.status).to.equal(200)
    expect(response.body).to.include({
      model: 'test-model',
      promptTokens: 2,
      completionTokens: 3
    })
    expect(response.body.cases).to.deep.equal([])
    expect(capturedPrompt).to.include('Summary:\nProfile setup overview')
  })

  it('preserves generation for existing requests without a summary', async () => {
    const response = await request(app)
      .post('/api/generate-tests')
      .send({
        storyTitle: 'Create a profile',
        acceptanceCriteria: 'A profile can be created.'
      })

    expect(response.status).to.equal(200)
    expect(response.body.cases).to.deep.equal([])
    expect(capturedPrompt).not.to.include('Summary:')
    expect(capturedPrompt).to.include('Story Title: Create a profile')
  })
})
