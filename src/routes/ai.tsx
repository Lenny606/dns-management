import { useState, useEffect, useRef } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useChat, fetchServerSentEvents, createChatClientOptions } from '@tanstack/ai-react'
import { clientTools } from '@tanstack/ai-client'
import { getDnsInfoDef, updateDnsRecordDef } from '../ai/tools'
import { Terminal, Send, ShieldCheck, ShieldAlert, Cpu, Globe, Activity } from 'lucide-react'
import { z } from 'zod'

export const Route = createFileRoute('/ai')({
  component: AIConfigPage,
})

// Define a schema for structured output demonstration
const dnsAnalysisSchema = z.object({
  healthScore: z.number().describe('A score from 0 to 100 representing the DNS health'),
  issues: z.array(z.string()).describe('List of potential issues found'),
  recommendations: z.array(z.string()).describe('List of recommendations for improvement'),
})

function AIConfigPage() {
  const [input, setInput] = useState('')
  const [model, setModel] = useState('gpt-4o-mini')
  const scrollRef = useRef<HTMLDivElement>(null)

  const { messages, sendMessage, isLoading, error, addToolApprovalResponse } = useChat({
    connection: fetchServerSentEvents('/api/chat', {
      headers: {
        'Content-Type': 'application/json',
      },
      // TanStack AI connection adapters handle messages. We can use the request function to inject the model.
      request: (messages) => ({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages, model }),
      }),
    }),
    clientTools: clientTools([getDnsInfoDef, updateDnsRecordDef]),
    onBeforeToolCall: async ({ toolCall }) => {
      // Show tool approval flow for specific tools
      if (toolCall.name === 'update_dns_record') {
        return { needsApproval: true }
      }
      return { needsApproval: false }
    },
    // Demonstration of structured output - though usually you'd want this only for specific turns
    // The hook will try to parse the assistant turn as this schema if the server returns it.
    outputSchema: dnsAnalysisSchema,
  })

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!input.trim() || isLoading) return
    sendMessage(input.trim())
    setInput('')
  }

  const runHealthCheck = () => {
    sendMessage("Perform a full DNS health check and provide a structured analysis.")
  }

  return (
    <div className="flex flex-col h-[calc(100vh-160px)] bg-black text-cyan-500 font-mono border-2 border-cyan-900 m-4 rounded-lg overflow-hidden shadow-[0_0_20px_rgba(0,255,255,0.1)]">
      {/* Header */}
      <div className="bg-cyan-950 px-4 py-2 flex items-center justify-between border-b border-cyan-800">
        <div className="flex items-center gap-2">
          <Terminal size={18} />
          <span className="text-sm font-bold uppercase tracking-widest">DNS AI Control Terminal v1.1.0</span>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <button 
            onClick={runHealthCheck}
            disabled={isLoading}
            className="flex items-center gap-2 px-3 py-1 bg-cyan-900/50 border border-cyan-700 rounded hover:bg-cyan-800 transition disabled:opacity-30"
          >
            <Activity size={14} />
            RUN ANALYSIS
          </button>
          <div className="flex items-center gap-2 border-l border-cyan-800 pl-4">
            <span className="opacity-50">MODEL:</span>
            <select 
              value={model} 
              onChange={(e) => setModel(e.target.value)}
              className="bg-black border border-cyan-800 text-cyan-400 px-2 py-0.5 rounded outline-none hover:border-cyan-500 transition"
            >
              <option value="gpt-4o-mini">GPT-4o Mini</option>
              <option value="gpt-4o">GPT-4o</option>
            </select>
          </div>
          <div className="flex items-center gap-1 border-l border-cyan-800 pl-4">
            <div className={`w-2 h-2 rounded-full ${isLoading ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`} />
            <span className="opacity-70">{isLoading ? 'PROCESSING' : 'READY'}</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full opacity-30 text-center space-y-4">
            <Globe size={64} className="animate-[spin_20s_linear_infinite]" />
            <p className="max-w-xs uppercase tracking-tighter">System Idle. Waiting for operator input or diagnostic trigger.</p>
          </div>
        )}
        {messages.map((message) => (
          <div key={message.id} className={`flex flex-col ${message.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`max-w-[85%] rounded-lg p-4 ${
              message.role === 'user' 
                ? 'bg-cyan-950/40 border border-cyan-700 text-cyan-200' 
                : 'bg-zinc-900/80 border border-zinc-800 text-cyan-400 backdrop-blur-sm'
            } shadow-[0_4px_12px_rgba(0,0,0,0.5)] relative overflow-hidden`}>
              {/* Scanline effect for assistant messages */}
              {message.role === 'assistant' && (
                <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />
              )}
              
              <div className="text-[10px] uppercase font-bold opacity-40 mb-3 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  {message.role === 'user' ? <Globe size={10} /> : <Cpu size={10} />}
                  {message.role}
                </div>
                <span>{new Date(message.id).toLocaleTimeString()}</span>
              </div>
              
              <div className="space-y-4 relative z-10">
                {message.parts.map((part, i) => {
                  if (part.type === 'text') {
                    return <p key={i} className="whitespace-pre-wrap leading-relaxed">{part.content}</p>
                  }
                  
                  if (part.type === 'structured-output') {
                    return (
                      <div key={i} className="mt-4 border-2 border-cyan-500/30 bg-cyan-950/20 p-4 rounded space-y-3">
                        <div className="text-xs font-bold text-cyan-300 uppercase flex items-center gap-2">
                          <Activity size={14} />
                          Structured Diagnostic Report
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-black/40 p-3 border border-cyan-900 rounded">
                            <span className="text-[10px] opacity-50 block mb-1">HEALTH SCORE</span>
                            <span className="text-2xl font-bold text-cyan-400">{(part.output as any)?.healthScore || '--'}%</span>
                          </div>
                          <div className="bg-black/40 p-3 border border-cyan-900 rounded">
                            <span className="text-[10px] opacity-50 block mb-1">STATUS</span>
                            <span className={`text-sm font-bold ${(part.output as any)?.healthScore > 80 ? 'text-green-400' : 'text-yellow-400'}`}>
                              {(part.output as any)?.healthScore > 80 ? 'OPTIMAL' : 'ATTENTION REQUIRED'}
                            </span>
                          </div>
                        </div>
                        <div>
                          <span className="text-[10px] opacity-50 block mb-2">IDENTIFIED ISSUES</span>
                          <ul className="text-xs space-y-1 text-red-400/80">
                            {(part.output as any)?.issues?.map((issue: string, idx: number) => (
                              <li key={idx}>• {issue}</li>
                            )) || <li className="opacity-30">None</li>}
                          </ul>
                        </div>
                        <div>
                          <span className="text-[10px] opacity-50 block mb-2">RECOMMENDATIONS</span>
                          <ul className="text-xs space-y-1 text-green-400/80">
                            {(part.output as any)?.recommendations?.map((rec: string, idx: number) => (
                              <li key={idx}>» {rec}</li>
                            )) || <li className="opacity-30">None</li>}
                          </ul>
                        </div>
                        {part.state === 'partial' && (
                          <div className="text-[10px] text-yellow-500 italic animate-pulse">
                            Analysis in progress... receiving data fragments...
                          </div>
                        )}
                      </div>
                    )
                  }

                  if (part.type === 'tool-call') {
                    return (
                      <div key={i} className="border border-yellow-700/50 bg-yellow-950/20 p-3 rounded text-sm space-y-2">
                        <div className="flex items-center gap-2 text-yellow-500 font-bold uppercase text-[10px]">
                          <ShieldAlert size={12} />
                          Tool Invocation: {part.name}
                        </div>
                        <pre className="text-[10px] text-yellow-200/70 overflow-x-auto p-2 bg-black/60 rounded border border-yellow-900/30">
                          {JSON.stringify(part.arguments, null, 2)}
                        </pre>
                        {part.approval && (
                          <div className="flex gap-2 pt-2">
                            <button 
                              onClick={() => addToolApprovalResponse({ id: part.approval!.id, approved: true })}
                              className="flex-1 bg-yellow-600 hover:bg-yellow-500 text-black font-bold py-1.5 rounded text-[10px] transition uppercase tracking-wider"
                            >
                              Confirm Action
                            </button>
                            <button 
                              onClick={() => addToolApprovalResponse({ id: part.approval!.id, approved: false })}
                              className="flex-1 border border-yellow-600 text-yellow-600 hover:bg-yellow-600/20 font-bold py-1.5 rounded text-[10px] transition uppercase tracking-wider"
                            >
                              Abort
                            </button>
                          </div>
                        )}
                        {!part.approval && part.state === 'call' && (
                          <div className="text-[10px] text-yellow-500/50 italic animate-pulse">
                            Waiting for tool response...
                          </div>
                        )}
                      </div>
                    )
                  }
                  
                  if (part.type === 'tool-result') {
                    return (
                      <div key={i} className="border border-green-700/50 bg-green-950/20 p-3 rounded text-sm space-y-2">
                        <div className="flex items-center gap-2 text-green-500 font-bold uppercase text-[10px]">
                          <ShieldCheck size={12} />
                          Data Retrieved: {part.name}
                        </div>
                        <pre className="text-[10px] text-green-200/70 overflow-x-auto p-2 bg-black/60 rounded border border-green-900/30">
                          {JSON.stringify(part.result, null, 2)}
                        </pre>
                      </div>
                    )
                  }
                  return null
                })}
              </div>
            </div>
          </div>
        ))}
        {error && (
          <div className="bg-red-950/30 border border-red-900 text-red-400 p-4 rounded-lg flex items-center gap-3">
            <ShieldAlert size={20} />
            <div>
              <p className="font-bold text-xs uppercase">Kernel Panic: Connection Failure</p>
              <p className="text-sm">{error.message}</p>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 bg-zinc-950 border-t border-cyan-900 flex gap-4 items-center shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
        <div className="text-cyan-900">
          <Terminal size={20} />
        </div>
        <input 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Command lookup, diagnostic request, or system update..."
          className="flex-1 bg-transparent border-none outline-none text-cyan-400 placeholder:text-cyan-900 text-sm"
          disabled={isLoading}
        />
        <button 
          type="submit"
          disabled={isLoading || !input.trim()}
          className="p-2 text-cyan-600 hover:text-cyan-400 disabled:opacity-10 transition group"
        >
          <Send size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
        </button>
      </form>
    </div>
  )
}
