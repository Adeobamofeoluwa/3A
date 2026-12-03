import { useRef, useEffect } from 'react'
import * as THREE from 'three'

/**
 * Full-screen 3D background scene: warm-lit wooden panels floating in
 * space, gently drifting and tilting toward the pointer. Renders
 * behind the hero content and pauses when scrolled off screen.
 */
export default function HeroScene() {
  const containerRef = useRef<HTMLDivElement>(null)
  const visibleRef = useRef(true)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const scene = new THREE.Scene()

    const camera = new THREE.PerspectiveCamera(
      50,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    )
    camera.position.set(0, 0.5, 10)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      return // WebGL unavailable; leave the CSS fallback behind
    }
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    container.appendChild(renderer.domElement)

    // Warm lighting like a workshop with sunlight through windows
    scene.add(new THREE.AmbientLight('#ffffff', 0.4))
    const keyLight = new THREE.DirectionalLight('#ffe3b8', 2.2)
    keyLight.position.set(6, 8, 4)
    scene.add(keyLight)
    const rimLight = new THREE.DirectionalLight('#8B6F47', 1.2)
    rimLight.position.set(-6, -3, 2)
    scene.add(rimLight)
    const accentLight = new THREE.PointLight('#C4A062', 30, 40)
    accentLight.position.set(-4, 3, 6)
    scene.add(accentLight)

    // Wood-tone material family
    const woodMaterials = [
      new THREE.MeshStandardMaterial({ color: '#8B6F47', roughness: 0.65, metalness: 0.1 }),
      new THREE.MeshStandardMaterial({ color: '#C4A062', roughness: 0.55, metalness: 0.15 }),
      new THREE.MeshStandardMaterial({ color: '#5C4432', roughness: 0.75, metalness: 0.05 }),
      new THREE.MeshStandardMaterial({ color: '#E8D5B5', roughness: 0.5, metalness: 0.1 }),
    ]

    const group = new THREE.Group()
    scene.add(group)

    // Floating wooden panels of varied shapes and sizes
    const geoms = [
      new THREE.BoxGeometry(1, 1.6, 0.12),
      new THREE.BoxGeometry(2, 0.9, 0.12),
      new THREE.CylinderGeometry(0.5, 0.5, 0.12, 32),
      new THREE.TorusGeometry(0.45, 0.16, 16, 40),
    ]
    const panels: { mesh: THREE.Mesh; baseY: number; phase: number; speed: number }[] = []
    for (let i = 0; i < 22; i++) {
      const geom = geoms[i % geoms.length]
      const mat = woodMaterials[i % woodMaterials.length].clone()
      const mesh = new THREE.Mesh(geom, mat)
      const spreadX = 16
      const spreadY = 9
      mesh.position.set(
        (Math.random() - 0.5) * spreadX,
        (Math.random() - 0.5) * spreadY,
        (Math.random() - 0.5) * 10 - 2
      )
      mesh.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        (Math.random() - 0.5) * 0.4
      )
      const s = 0.4 + Math.random() * 1.2
      mesh.scale.setScalar(s)
      group.add(mesh)
      panels.push({ mesh, baseY: mesh.position.y, phase: Math.random() * Math.PI * 2, speed: 0.3 + Math.random() * 0.5 })
    }

    // Pointer parallax
    const target = { x: 0, y: 0 }
    function onPointerMove(e: PointerEvent) {
      target.x = (e.clientX / window.innerWidth) * 2 - 1
      target.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onPointerMove)

    // Pause rendering when scrolled away
    const io = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting
    }, { threshold: 0.05 })
    io.observe(container)

    let raf = 0
    const clock = new THREE.Clock()
    function animate() {
      raf = requestAnimationFrame(animate)
      if (!visibleRef.current) return

      const t = clock.getElapsedTime()
      panels.forEach(({ mesh, baseY, phase, speed }) => {
        mesh.position.y = baseY + Math.sin(t * speed + phase) * 0.4
        mesh.rotation.y += 0.002
        mesh.rotation.x += 0.001
      })
      group.rotation.y += (target.x * 0.12 - group.rotation.y) * 0.03
      group.rotation.x += (target.y * 0.08 - group.rotation.x) * 0.03
      camera.position.x += (target.x * 0.6 - camera.position.x) * 0.04
      camera.position.y += (-target.y * 0.4 + 0.5 - camera.position.y) * 0.04
      camera.lookAt(0, 0, 0)

      renderer.render(scene, camera)
    }
    animate()

    function onResize() {
      if (!container) return
      camera.aspect = container.clientWidth / container.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(container.clientWidth, container.clientHeight)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('resize', onResize)
      io.disconnect()
      geoms.forEach((g) => g.dispose())
      woodMaterials.forEach((m) => m.dispose())
      renderer.dispose()
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return <div ref={containerRef} className="absolute inset-0" aria-hidden="true" />
}
