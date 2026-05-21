'use client'
import { motion } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'

const categories = [
  { name: 'Shiva', image: 'https://images.unsplash.com/photo-1590492211933-2a6285a85536?q=80&w=2070&auto=format&fit=crop', count: '120+ Temples' },
  { name: 'Krishna', image: 'https://images.unsplash.com/photo-1597163860570-55734563a3d5?q=80&w=1974&auto=format&fit=crop', count: '85+ Temples' },
  { name: 'Hanuman', image: 'https://images.unsplash.com/photo-1596402184320-417d717867cd?q=80&w=2070&auto=format&fit=crop', count: '60+ Temples' },
  { name: 'Devi', image: 'https://images.unsplash.com/photo-1583089892943-e02e5b017b6a?q=80&w=2070&auto=format&fit=crop', count: '95+ Temples' },
]

export const TempleCategories = () => {
  return (
    <section className="py-24 bg-ivory">
      <div className="container mx-auto px-6">
        <div className="flex flex-col items-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-temple-black mb-4 tracking-tight">Explore Sacred Realms</h2>
          <div className="w-24 h-1 bg-saffron rounded-full" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {categories.map((cat, i) => (
            <Link key={cat.name} href="/temples">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -10 }}
                className="group relative h-80 overflow-hidden rounded-3xl cursor-pointer divine-glow shadow-xl"
              >
                <div className="absolute inset-0 bg-temple-black/40 group-hover:bg-temple-black/20 transition-all z-10" />
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute bottom-0 left-0 right-0 p-8 z-20">
                  <h3 className="text-2xl font-bold text-white mb-1 tracking-tight">{cat.name} Temples</h3>
                  <p className="text-gold font-medium text-sm tracking-widest uppercase">{cat.count}</p>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
