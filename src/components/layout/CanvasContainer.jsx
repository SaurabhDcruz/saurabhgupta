import * as THREE from 'three'
import { Component, Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import SceneManager from '@/scenes/core/SceneManager.jsx'
import RenderPipeline from '@/scenes/core/RenderPipeline.jsx'

function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas')
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')
    if (!gl) return false
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    console.warn('3D Canvas disabled due to WebGL error:', error?.message || error)
  }

  render() {
    if (this.state.hasError) {
      return null
    }
    return this.props.children
  }
}

export default function CanvasContainer() {
  const containerRef = useRef(null)
  const [webglSupported] = useState(() => isWebGLAvailable())

  useEffect(() => {
    if (!webglSupported) return
    const canvas = containerRef.current?.querySelector('canvas')
    if (!canvas) return

    const handleContextLost = (event) => {
      event.preventDefault()
      console.warn('WebGL context lost. Attempting recovery...')
    }

    canvas.addEventListener('webglcontextlost', handleContextLost)
    return () => {
      canvas.removeEventListener('webglcontextlost', handleContextLost)
    }
  }, [webglSupported])

  if (!webglSupported) {
    return null
  }

  return (
    <CanvasErrorBoundary>
      <div className="canvas-container" ref={containerRef}>
        <Canvas
          camera={{ position: [0, 1.5, 8], fov: 36 }}
          dpr={[1, 1.5]}
          shadows={{ type: THREE.PCFShadowMap }}
          gl={{
            powerPreference: "high-performance",
            antialias: false,
            stencil: false,
            depth: true,
            alpha: true,
            preserveDrawingBuffer: false
          }}
        >
          <color attach="background" args={[0x05070f]} />
          <Suspense fallback={<Html center className="canvas-fallback">Loading scene...</Html>}>
            <SceneManager />
            <RenderPipeline />
          </Suspense>
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  )
}
