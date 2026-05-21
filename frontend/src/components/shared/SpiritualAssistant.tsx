'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageSquare, X, Send, Sparkles } from 'lucide-react'

export const SpiritualAssistant = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Namaste! I am your Spiritual Assistant. How may I assist you in your sacred journey today?' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSend = async () => {
    if (!input.trim() || loading) return

    const userMsg = { role: 'user', text: input }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    // Add an empty assistant message to populate
    setMessages(prev => [...prev, { role: 'assistant', text: '' }])

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/api/v1/ai/chat/stream?message=${encodeURIComponent(input)}`)
      const reader = response.body?.getReader()
      if (!reader) throw new Error('No reader')

      const decoder = new TextDecoder()
      let assistantText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6)
            if (dataStr === '[DONE]') break
            
            try {
              const data = JSON.parse(dataStr)
              if (data.response) {
                assistantText += data.response
                setMessages(prev => {
                  const newMsgs = [...prev]
                  newMsgs[newMsgs.length - 1] = { role: 'assistant', text: assistantText }
                  return newMsgs
                })
              } else if (data.error) {
                assistantText = `Divine connection error: ${data.error}`
                setMessages(prev => {
                  const newMsgs = [...prev]
                  newMsgs[newMsgs.length - 1] = { role: 'assistant', text: assistantText }
                  return newMsgs
                })
              }
            } catch (e) {
              console.error('Error parsing SSE data', e)
            }
          }
        }
      }
    } catch (error) {
      console.error('Fetch error:', error)
      setMessages(prev => {
        const newMsgs = [...prev]
        newMsgs[newMsgs.length - 1] = { role: 'assistant', text: 'I am sorry, I am unable to connect to the divine knowledge base at the moment. Please try again later.' }
        return newMsgs
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed bottom-8 left-8 z-[60]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-6 w-80 md:w-96 h-[500px] bg-temple-black/90 backdrop-blur-2xl border border-gold/20 rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden divine-glow"
          >
            {/* Header */}
            <div className="p-6 border-b border-gold/10 flex items-center justify-between bg-gold/5">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gold/10 text-gold">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-ivory font-bold text-sm tracking-tight">Spiritual Assistant</h3>
                  <p className="text-[10px] text-gold/40 uppercase tracking-widest font-bold">Vedic Wisdom AI</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-gold/40 hover:text-gold transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 p-6 overflow-y-auto space-y-4 font-light scrollbar-hide">
              {messages.map((msg, i) => (
                <div 
                  key={i} 
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${
                    msg.role === 'user' 
                      ? 'bg-gold text-maroon font-bold rounded-tr-none' 
                      : 'bg-white/5 border border-gold/10 text-ivory/80 rounded-tl-none'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white/5 border border-gold/10 p-4 rounded-2xl rounded-tl-none animate-pulse">
                    <div className="flex gap-1">
                      <div className="w-1 h-1 bg-gold/40 rounded-full animate-bounce" />
                      <div className="w-1 h-1 bg-gold/40 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <div className="w-1 h-1 bg-gold/40 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-6 border-t border-gold/10 bg-black/20">
              <div className="flex gap-2">
                <input 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask about Vedas, Gita, or Rituals..."
                  className="flex-1 bg-white/5 border border-gold/10 rounded-xl px-4 py-3 text-xs text-ivory outline-none focus:border-gold/30 transition-all placeholder:text-gold/20"
                />
                <button 
                  onClick={handleSend}
                  className="p-3 rounded-xl bg-gold text-maroon hover:scale-105 transition-transform shadow-lg"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 rounded-full gold-gradient flex items-center justify-center text-maroon shadow-2xl divine-glow relative"
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-saffron opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-saffron"></span>
          </span>
        )}
      </motion.button>
    </div>
  )
}
