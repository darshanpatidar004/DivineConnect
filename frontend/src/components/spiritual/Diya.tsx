'use client'

import { motion } from 'framer-motion'

export const Diya = () => {
  return (
    <div className="relative w-12 h-12 flex items-center justify-center">
      {/* Diya Base */}
      <div className="absolute bottom-0 w-10 h-6 bg-maroon rounded-b-full border-t-2 border-gold/50" />
      
      {/* Flame */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.7, 1, 0.7],
          y: [0, -2, 0],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute bottom-6 w-4 h-8 bg-gradient-to-t from-saffron via-gold to-ivory rounded-full blur-[2px] divine-glow"
      />
      
      {/* Outer Glow */}
      <motion.div
        animate={{
          scale: [1, 1.5, 1],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute bottom-4 w-12 h-12 bg-saffron rounded-full blur-xl"
      />
    </div>
  )
}
