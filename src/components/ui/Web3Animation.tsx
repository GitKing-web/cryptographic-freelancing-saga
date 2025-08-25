"use client"
import React, { useRef, useEffect } from 'react'
import { gsap } from 'gsap'

const Web3Animation: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)
    let particles: Particle[] = []

    const mouse = {
      x: width / 2,
      y: height / 2,
    }

    class Particle {
      x: number
      y: number
      radius: number
      vx: number
      vy: number
      color: string

      constructor() {
        this.x = Math.random() * width
        this.y = Math.random() * height
        this.radius = Math.random() * 1.5 + 1
        this.vx = Math.random() * 1 - 0.5
        this.vy = Math.random() * 1 - 0.5
        this.color = 'rgba(255, 255, 255, 0.8)'
      }

      draw() {
        if (!ctx) return
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
        ctx.fillStyle = this.color
        ctx.fill()
      }

      update() {
        this.x += this.vx
        this.y += this.vy

        if (this.x < 0 || this.x > width) this.vx *= -1
        if (this.y < 0 || this.y > height) this.vy *= -1

        this.draw()
      }
    }

    function init() {
      for (let i = 0; i < 150; i++) {
        particles.push(new Particle())
      }
    }

    function animate() {
      if (!ctx) return
      ctx.clearRect(0, 0, width, height)

      for (let i = 0; i < particles.length; i++) {
        particles[i].update()
      }

      connect()

      requestAnimationFrame(animate)
    }

    function connect() {
        if (!ctx) return
        let opacityValue = 1
        for (let a = 0; a < particles.length; a++) {
            for (let b = a; b < particles.length; b++) {
                const distance = Math.sqrt(
                    (particles[a].x - particles[b].x) * (particles[a].x - particles[b].x) +
                    (particles[a].y - particles[b].y) * (particles[a].y - particles[b].y)
                )

                if (distance < 100) {
                    opacityValue = 1 - distance / 100
                    ctx.strokeStyle = `rgba(255, 255, 255, ${opacityValue})`
                    ctx.lineWidth = 1
                    ctx.beginPath()
                    ctx.moveTo(particles[a].x, particles[a].y)
                    ctx.lineTo(particles[b].x, particles[b].y)
                    ctx.stroke()
                }
            }
        }
    }

    const handleResize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
      particles = []
      init()
    }
    
    const handleMouseMove = (event: MouseEvent) => {
        mouse.x = event.clientX
        mouse.y = event.clientY
    }

    window.addEventListener('resize', handleResize)
    window.addEventListener('mousemove', handleMouseMove)

    init()
    animate()

    // GSAP animations
    gsap.to(mouse, {
        duration: 5,
        x: width / 3,
        y: height / 3,
        repeat: -1,
        yoyo: true,
        ease: 'power1.inOut',
    })

    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: -1,
        background: 'linear-gradient(to bottom, #000000, #0c0c2c)',
      }}
    />
  )
}

export default Web3Animation
