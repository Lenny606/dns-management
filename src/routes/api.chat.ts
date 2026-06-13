import { createFileRoute } from '@tanstack/react-router'
import { chat, toServerSentEventsResponse } from '@tanstack/ai'
import { openaiText } from '@tanstack/ai-openai'
import { getDnsInfo, updateDnsRecord } from '../ai/tools'

export const Route = createFileRoute('/api/chat')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const abortController = new AbortController()
        const body = await request.json()
        const { messages, model = 'gpt-4o-mini' } = body

        console.log(`AI Chat request with model: ${model}`)

        const stream = chat({
          adapter: openaiText(model),
          messages,
          systemPrompts: [
            'You are a helpful DNS management assistant.',
            'You can help users look up DNS records and update them.',
            'Always be concise and professional.',
          ],
          tools: [getDnsInfo, updateDnsRecord],
          abortController,
          debug: true, // Enable debug logging for observability
        })

        return toServerSentEventsResponse(stream, { abortController })
      },
    },
  },
})
