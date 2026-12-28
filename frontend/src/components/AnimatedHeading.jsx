import { motion, useReducedMotion } from 'motion/react'

export default function AnimatedHeading({
  teks,
  className = '',
  as: Tag = 'h2',
  delay = 0,
  tiap = 0.04,
}) {
  const kurangi = useReducedMotion()

  if (kurangi || !teks) {
    return <Tag className={className}>{teks}</Tag>
  }

  const kata = teks.split(' ')

  return (
    <Tag className={className} aria-label={teks}>
      {kata.map((k, i) => (
        <span key={i} aria-hidden="true">
          <motion.span
            className="inline-block"
            initial={{ opacity: 0, y: '0.6em' }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{
              duration: 0.5,
              delay: delay / 1000 + i * tiap,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {k}
          </motion.span>
          {i < kata.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  )
}