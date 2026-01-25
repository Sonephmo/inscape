'use client'

import { useEffect, useState } from 'react'
import styles from './surveyBackground.module.css'

interface SurveyBackgroundProps {
  step: number // 0-6 (7 sections)
}

const variants = {
  step0: {
    width: 486,
    height: 867,
    x: -44,
    y: -8,
    rotate: 0,
    filter: 'blur(0px)',
  },
  step1: {
    width: 606,
    height: 1080,
    x: -46,
    y: -429,
    rotate: 0.51,
    filter: 'blur(0px)',
  },
  step2: {
    width: 773.51,
    height: 1378.72,
    x: -188.97,
    y: -322.76,
    rotate: -0.85,
    filter: 'blur(0px)',
  },
  step3: {
    width: 998.31,
    height: 1779.41,
    x: -334.14,
    y: -630.4,
    rotate: 2.1,
    filter: 'blur(0px)',
  },
  step4: {
    width: 1194.93,
    height: 2129.87,
    x: -445.62,
    y: -820.25,
    rotate: -1.92,
    filter: 'blur(0.5px)',
  },
  step5: {
    width: 1194.93,
    height: 2129.87,
    x: -448,
    y: -361,
    rotate: -1.92,
    filter: 'blur(0.5px)',
  },
  step6: {
    width: 841.06,
    height: 1499.13,
    x: -157,
    y: -76,
    rotate: -1.92,
    filter: 'blur(0.5px)',
  },
}

export default function SurveyBackground({ step }: SurveyBackgroundProps) {
  const stepKey = `step${step}` as keyof typeof variants
  const [currentVariant, setCurrentVariant] = useState(variants[stepKey])

  useEffect(() => {
    setCurrentVariant(variants[stepKey])
  }, [step, stepKey])

  return (
    <div className={styles.frame}>
      <div
        className={styles.bg}
        style={{
          transformOrigin: 'center center',
          width: `${currentVariant.width}px`,
          height: `${currentVariant.height}px`,
          transform: `translate(${currentVariant.x}px, ${currentVariant.y}px) rotate(${currentVariant.rotate}deg)`,
          filter: currentVariant.filter,
          transition: 'transform 1.6s cubic-bezier(0.4, 0.0, 0.2, 1), width 1.6s cubic-bezier(0.4, 0.0, 0.2, 1), height 1.6s cubic-bezier(0.4, 0.0, 0.2, 1), filter 1.6s ease',
        }}
      />
    </div>
  )
}
