import { useRef, useEffect, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { Loader2, Box } from 'lucide-react'

interface ModelViewerProps {
  url: string
  className?: string
}

/**
 * Interactive 3D product preview: loads a GLB/GLTF model, auto-frames it,
 * and lets the visitor drag to rotate and pinch/scroll to zoom. Auto-spins
 * until the visitor grabs it, and pauses rendering when off screen.
 */
export default function ModelViewer({ url, className }: ModelViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    if (!container || !url) return

    const scene = new THREE.Scene()

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    )

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      setFailed(true)
      setLoading(false)
      return
    }
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    container.appendChild(renderer.domElement)

    // Warm studio lighting
    scene.add(new THREE.AmbientLight('#ffffff', 0.6))
    const keyLight = new THREE.DirectionalLight('#ffe9cf', 2.4)
    keyLight.position.set(5, 8, 6)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(1024, 1024)
    scene.add(keyLight)
    const fillLight = new THREE.DirectionalLight('#d9c6a5', 0.8)
    fillLight.position.set(-6, 3, -4)
    scene.add(fillLight)
    const rimLight = new THREE.PointLight('#C4A062', 20, 30)
    rimLight.position.set(0, 4, -8)
    scene.add(rimLight)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.minDistance = 1
    controls.maxDistance = 20
    controls.autoRotate = true
    controls.autoRotateSpeed = 2
    controls.addEventListener('start', () => { controls.autoRotate = false })

    const root = new THREE.Group()
    scene.add(root)

    let visible = true
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    }, { threshold: 0.05 })
    io.observe(container)

    let raf = 0
    function animate() {
      raf = requestAnimationFrame(animate)
      if (!visible) return
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    let cleanupModel: (() => void) | null = null

    new GLTFLoader().load(
      url,
      (gltf) => {
        const model = gltf.scene

        // Normalize: center the model and scale it to a consistent size
        const box = new THREE.Box3().setFromObject(model)
        const size = box.getSize(new THREE.Vector3())
        const center = box.getCenter(new THREE.Vector3())
        const maxDim = Math.max(size.x, size.y, size.z) || 1
        const scale = 4 / maxDim
        model.scale.setScalar(scale)
        model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale)
        model.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            obj.castShadow = true
            obj.receiveShadow = true
          }
        })
        root.add(model)

        // Soft ground shadow
        const ground = new THREE.Mesh(
          new THREE.CircleGeometry(4, 48),
          new THREE.ShadowMaterial({ opacity: 0.18 })
        )
        ground.rotation.x = -Math.PI / 2
        ground.position.y = 0.001
        ground.receiveShadow = true
        root.add(ground)

        // Frame the camera on the scaled model
        const scaledHeight = size.y * scale
        const dist = Math.max(scaledHeight * 1.9, 5)
        camera.position.set(dist * 0.55, scaledHeight * 0.65 + 1, dist)
        camera.lookAt(0, scaledHeight / 2, 0)
        controls.target.set(0, scaledHeight / 2, 0)
        controls.update()

        setLoading(false)

        cleanupModel = () => {
          root.remove(model)
          model.traverse((obj) => {
            const mesh = obj as THREE.Mesh
            if (mesh.isMesh) {
              mesh.geometry?.dispose()
              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
              mats.forEach((m) => m?.dispose())
            }
          })
          ground.geometry.dispose()
          ;(ground.material as THREE.Material).dispose()
        }
      },
      undefined,
      (err) => {
        console.error('Model load failed:', err)
        setFailed(true)
        setLoading(false)
      }
    )

    function onResize() {
      if (!container) return
      camera.aspect = container.clientWidth / container.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(container.clientWidth, container.clientHeight)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      io.disconnect()
      controls.dispose()
      if (cleanupModel) cleanupModel()
      renderer.dispose()
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [url])

  if (failed) {
    return (
      <div className={`flex flex-col items-center justify-center bg-stone-100 rounded-xl text-stone-400 gap-2 ${className || ''}`}>
        <Box className="w-8 h-8" />
        <p className="text-sm">3D preview could not load</p>
      </div>
    )
  }

  return (
    <div className={`relative ${className || ''}`}>
      <div ref={containerRef} className="w-full h-full touch-none" />
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-stone-100 rounded-xl">
          <Loader2 className="w-7 h-7 text-stone-400 animate-spin" />
          <p className="text-xs text-stone-400">Loading 3D preview...</p>
        </div>
      )}
      {!loading && (
        <p className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/50 text-white text-xs px-3 py-1 rounded-full pointer-events-none whitespace-nowrap">
          Drag to rotate - Pinch or scroll to zoom
        </p>
      )}
    </div>
  )
}
