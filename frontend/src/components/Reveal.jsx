import { motion, useReducedMotion } from 'motion/react'

export default function Reveal({
  className = '',
  delay = 0,
  style,
  children,
  ...rest
}) {
  const kurangi = useReducedMotion()

  return (
    <motion.div
      className={className}
      style={style}
      initial={kurangi ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15, margin: '0px 0px -40px 0px' }}
      transition={{ duration: 0.6, delay: delay / 1000, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}