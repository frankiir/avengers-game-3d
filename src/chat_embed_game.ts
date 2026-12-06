import * as THREE from 'three'

export function initIronManChatGame(container: HTMLElement) {
  // --- SCENE, CAMERA, RENDERER ---
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#070d19')
  scene.fog = new THREE.FogExp2('#091224', 0.0085)

  const camera = new THREE.PerspectiveCamera(58, container.clientWidth / Math.max(1, container.clientHeight), 0.1, 400)
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  renderer.setSize(container.clientWidth, container.clientHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.25
  renderer.shadowMap.enabled = true
  container.appendChild(renderer.domElement)

  // --- LIGHTING (Cinematic City Sunset / Neon) ---
  const hemi = new THREE.HemisphereLight('#7dd3fc', '#1e293b', 0.9)
  scene.add(hemi)
  const sun = new THREE.DirectionalLight('#fde68a', 2.4)
  sun.position.set(45, 70, 35)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  scene.add(sun)
  const rimLight = new THREE.DirectionalLight('#38bdf8', 1.2)
  rimLight.position.set(-40, 30, -40)
  scene.add(rimLight)

  // --- CITY ENVIRONMENT (GTA-style Skyline, Zero Blood) ---
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(320, 320),
    new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.75, metalness: 0.2 })
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)

  const grid = new THREE.GridHelper(300, 60, '#1e3a8a', '#1e293b')
  grid.position.y = 0.03
  scene.add(grid)

  // City Skyscrapers
  const buildingMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.7, roughness: 0.25 })
  const windowGlowMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' })
  for (let i = 0; i < 42; i++) {
    const angle = (i / 42) * Math.PI * 2
    const radius = 38 + (i % 4) * 22
    const bx = Math.cos(angle) * radius
    const bz = Math.sin(angle) * radius
    const bh = 14 + (i % 5) * 9
    const bw = 6 + (i % 3) * 2.5
    const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bw), buildingMat)
    b.position.set(bx, bh / 2, bz)
    b.castShadow = true
    b.receiveShadow = true
    scene.add(b)

    // Top beacon strip
    const strip = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.1, 0.35, bw + 0.1), windowGlowMat)
    strip.position.set(bx, bh - 0.8, bz)
    scene.add(strip)
  }

  // --- REALISTIC IRON MAN MARK 85 MODEL ---
  const playerGroup = new THREE.Group()
  playerGroup.position.set(0, 0, 12)
  scene.add(playerGroup)

  const redArmor = new THREE.MeshStandardMaterial({ color: '#8b1a1a', metalness: 0.9, roughness: 0.18 })
  const goldArmor = new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: 0.94, roughness: 0.14 })
  const darkJoint = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.6, roughness: 0.45 })
  const arcGlow = new THREE.MeshBasicMaterial({ color: '#7dd3fc' })

  const torso = new THREE.Group()
  torso.position.y = 1.15
  playerGroup.add(torso)

  // Athletic V-Taper Chest & Waist
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 20), redArmor)
  chest.scale.set(1.08, 1.0, 0.72)
  chest.position.y = 0.16
  chest.castShadow = true
  torso.add(chest)

  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.36, 18), goldArmor)
  waist.scale.set(0.85, 1, 0.7)
  waist.position.y = -0.1
  torso.add(waist)

  // Arc Reactor
  const arc = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 6), arcGlow)
  arc.rotation.x = Math.PI / 2
  arc.position.set(0, 0.17, 0.19)
  torso.add(arc)

  // Head & Gold Faceplate
  const headGroup = new THREE.Group()
  headGroup.position.set(0, 0.52, 0)
  torso.add(headGroup)
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.155, 22, 22), redArmor)
  helmet.scale.set(0.92, 1.12, 0.98)
  headGroup.add(helmet)
  const faceplate = new THREE.Mesh(
    new THREE.SphereGeometry(0.145, 20, 20, -Math.PI * 0.35, Math.PI * 0.7, Math.PI * 0.25, Math.PI * 0.55),
    goldArmor
  )
  faceplate.position.set(0, -0.01, 0.038)
  headGroup.add(faceplate)

  // Eyes
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.014, 0.02), arcGlow)
  eyeL.position.set(-0.048, 0.02, 0.148)
  const eyeR = eyeL.clone()
  eyeR.position.x = 0.048
  headGroup.add(eyeL, eyeR)

  // Arms
  const armL = new THREE.Group()
  armL.position.set(-0.31, 0.22, 0)
  const armLM = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.4, 8, 14), goldArmor)
  armLM.position.y = -0.22
  armL.add(armLM)
  torso.add(armL)

  const armR = new THREE.Group()
  armR.position.set(0.31, 0.22, 0)
  const armRM = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.4, 8, 14), goldArmor)
  armRM.position.y = -0.22
  armR.add(armRM)
  torso.add(armR)

  // Energy Blade (Visible during Melee Combo)
  const nanoBlade = new THREE.Mesh(
    new THREE.ConeGeometry(0.055, 0.75, 6),
    new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.85 })
  )
  nanoBlade.rotation.x = Math.PI / 2
  nanoBlade.position.set(0, -0.45, 0.4)
  nanoBlade.visible = false
  armR.add(nanoBlade)

  // Legs & Boot Thrusters
  const legL = new THREE.Group()
  legL.position.set(-0.11, 0.68, 0)
  const legLM = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.46, 8, 14), redArmor)
  legLM.position.y = -0.3
  legL.add(legLM)
  const flameL = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.45, 10), arcGlow)
  flameL.rotation.x = Math.PI
  flameL.position.y = -0.78
  flameL.visible = false
  legL.add(flameL)
  playerGroup.add(legL)

  const legR = new THREE.Group()
  legR.position.set(0.11, 0.68, 0)
  const legRM = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.46, 8, 14), redArmor)
  legRM.position.y = -0.3
  legR.add(legRM)
  const flameR = flameL.clone()
  legR.add(flameR)
  playerGroup.add(legR)

  // Unibeam Laser Mesh
  const unibeamMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.28, 32, 12),
    new THREE.MeshBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.85 })
  )
  unibeamMesh.rotation.x = Math.PI / 2
  unibeamMesh.position.set(0, 1.3, 16)
  unibeamMesh.visible = false
  playerGroup.add(unibeamMesh)

  // --- MECHANICAL ULTRON DRONES (ZERO BLOOD, ENERGY SPARKS ONLY) ---
  interface Drone {
    mesh: THREE.Group
    hp: number
    maxHp: number
    vel: THREE.Vector3
  }
  const drones: Drone[] = []
  const droneMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.85, roughness: 0.25 })
  const droneCoreMat = new THREE.MeshBasicMaterial({ color: '#f43f5e' })

  function spawnDrones(count: number) {
    for (let i = 0; i < count; i++) {
      const g = new THREE.Group()
      const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 1), droneMat)
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), droneCoreMat)
      eye.position.z = 0.52
      g.add(body, eye)
      const ang = (i / count) * Math.PI * 2
      const dist = 14 + Math.random() * 14
      g.position.set(Math.cos(ang) * dist, 1.5 + Math.random() * 5, Math.sin(ang) * dist)
      scene.add(g)
      drones.push({ mesh: g, hp: 100, maxHp: 100, vel: new THREE.Vector3() })
    }
  }
  spawnDrones(6)

  // --- PROJECTILES & SPARK PARTICLES ---
  interface Bolt {
    mesh: THREE.Mesh
    vel: THREE.Vector3
    life: number
    dmg: number
    homing?: boolean
  }
  const bolts: Bolt[] = []

  interface Spark {
    mesh: THREE.Mesh
    vel: THREE.Vector3
    life: number
  }
  const sparks: Spark[] = []

  function emitSparks(pos: THREE.Vector3, colorHex: string, count = 12) {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex })
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), mat)
      m.position.copy(pos)
      scene.add(m)
      sparks.push({
        mesh: m,
        vel: new THREE.Vector3((Math.random() - 0.5) * 12, Math.random() * 8, (Math.random() - 0.5) * 12),
        life: 0.45 + Math.random() * 0.25,
      })
    }
  }

  // --- STATE & CONTROLS (NEVER CLOSES / NEVER USES POINTER LOCK) ---
  let score = 0
  let comboStep = 0
  let comboTimer = 0
  let unibeamTimer = 0
  let yaw = Math.PI
  let pitch = 0.18
  let isDragging = false
  let lastMouseX = 0
  let lastMouseY = 0
  let velY = 0
  const keys: Record<string, boolean> = {}

  const hudScore = document.getElementById('hud-score')
  const hudAlt = document.getElementById('hud-alt')
  const hudStatus = document.getElementById('hud-status')

  function setStatus(txt: string) {
    if (hudStatus) hudStatus.textContent = txt
  }

  function getForwardDir() {
    return new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)).normalize()
  }

  function fireRepulsor() {
    const dir = getForwardDir()
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 10),
      new THREE.MeshBasicMaterial({ color: '#38bdf8' })
    )
    m.position.copy(playerGroup.position).add(new THREE.Vector3(0, 1.35, 0)).addScaledVector(dir, 0.7)
    scene.add(m)
    bolts.push({ mesh: m, vel: dir.multiplyScalar(48), life: 1.5, dmg: 45 })
    setStatus('REPULSOR BLAST!')
  }

  function fireMissiles() {
    const dir = getForwardDir()
    for (let i = -1; i <= 1; i++) {
      const m = new THREE.Mesh(
        new THREE.ConeGeometry(0.1, 0.4, 8),
        new THREE.MeshBasicMaterial({ color: '#fbbf24' })
      )
      m.position.copy(playerGroup.position).add(new THREE.Vector3(i * 0.4, 1.6, 0))
      scene.add(m)
      const v = dir.clone().multiplyScalar(28)
      v.x += i * 4
      v.y += 3
      bolts.push({ mesh: m, vel: v, life: 2.2, dmg: 65, homing: true })
    }
    setStatus('MICRO-MISSILE BARRAGE!')
  }

  function fireUnibeam() {
    unibeamTimer = 0.55
    unibeamMesh.visible = true
    const dir = getForwardDir()
    for (let i = drones.length - 1; i >= 0; i--) {
      const d = drones[i]
      const toDrone = d.mesh.position.clone().sub(playerGroup.position)
      if (toDrone.length() < 32 && toDrone.normalize().dot(dir) > 0.72) {
        damageDrone(i, 120)
      }
    }
    setStatus('CHEST UNIBEAM!')
  }

  function groundSlam() {
    playerGroup.position.y = 0
    velY = 0
    emitSparks(playerGroup.position.clone().add(new THREE.Vector3(0, 0.2, 0)), '#fbbf24', 26)
    for (let i = drones.length - 1; i >= 0; i--) {
      if (drones[i].mesh.position.distanceTo(playerGroup.position) < 9) {
        damageDrone(i, 110)
      }
    }
    setStatus('SUPERHERO LANDING SLAM!')
  }

  function meleeCombo() {
    comboStep = (comboStep % 3) + 1
    comboTimer = 0.35
    nanoBlade.visible = true
    const dir = getForwardDir()
    playerGroup.position.addScaledVector(dir, 1.1)
    for (let i = drones.length - 1; i >= 0; i--) {
      if (drones[i].mesh.position.distanceTo(playerGroup.position) < 4.5) {
        damageDrone(i, 75)
      }
    }
    setStatus(`NANOTECH MELEE COMBO x${comboStep}!`)
  }

  function damageDrone(idx: number, dmg: number) {
    const d = drones[idx]
    if (!d) return
    d.hp -= dmg
    emitSparks(d.mesh.position.clone(), '#38bdf8', 10)
    if (d.hp <= 0) {
      emitSparks(d.mesh.position.clone(), '#fbbf24', 22)
      scene.remove(d.mesh)
      drones.splice(idx, 1)
      score += 100
      if (hudScore) hudScore.textContent = String(score)
      if (drones.length === 0) {
        spawnDrones(6)
        setStatus('WAVE CLEARED! +6 DRONES')
      }
    }
  }

  // Expose button triggers for on-screen HUD
  ;(window as unknown as Record<string, () => void>).__ironManActions = {
    repulsor: fireRepulsor,
    missiles: fireMissiles,
    unibeam: fireUnibeam,
    slam: groundSlam,
    melee: meleeCombo,
  } as unknown as () => void

  // Keyboard Listeners (preventDefault so embed NEVER scrolls or loses focus!)
  const blockKeys = new Set([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'tab'])
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase()
    if (blockKeys.has(k)) e.preventDefault()
    keys[k] = true
    if (k === '1') fireRepulsor()
    if (k === '2' || k === 'e') fireUnibeam()
    if (k === '3' || k === 'q') fireMissiles()
    if (k === '4' || k === 'r') groundSlam()
    if (k === '5' || k === 'f') meleeCombo()
  })
  window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false
  })

  // Smooth Mouse Drag Orbit (NO PointerLock so Esc never exits)
  renderer.domElement.addEventListener('mousedown', (e) => {
    container.focus()
    if (e.button === 0) {
      isDragging = true
      lastMouseX = e.clientX
      lastMouseY = e.clientY
    }
  })
  window.addEventListener('mouseup', () => {
    isDragging = false
  })
  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return
    const dx = e.clientX - lastMouseX
    const dy = e.clientY - lastMouseY
    lastMouseX = e.clientX
    lastMouseY = e.clientY
    yaw -= dx * 0.006
    pitch = THREE.MathUtils.clamp(pitch + dy * 0.005, -0.35, 1.1)
  })

  window.addEventListener('resize', () => {
    const w = container.clientWidth
    const h = Math.max(1, container.clientHeight)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
  })

  // --- MAIN ANIMATION LOOP ---
  const clock = new THREE.Clock()
  function animate() {
    requestAnimationFrame(animate)
    const dt = Math.min(clock.getDelta(), 0.05)
    const t = clock.elapsedTime

    // Movement & Flight
    const boost = keys['shift'] ? 2.1 : 1.0
    const fwd = getForwardDir()
    const right = new THREE.Vector3(-fwd.z, 0, fwd.x)
    const move = new THREE.Vector3()
    if (keys['w'] || keys['arrowup']) move.add(fwd)
    if (keys['s'] || keys['arrowdown']) move.sub(fwd)
    if (keys['d'] || keys['arrowright']) move.add(right)
    if (keys['a'] || keys['arrowleft']) move.sub(right)

    const isMoving = move.lengthSq() > 0
    if (isMoving) {
      move.normalize()
      playerGroup.position.addScaledVector(move, 16 * boost * dt)
      const targetRot = Math.atan2(move.x, move.z)
      playerGroup.rotation.y = targetRot
    } else {
      playerGroup.rotation.y = yaw
    }

    // Vertical Hover & Flight
    if (keys[' ']) {
      velY = 12 * boost
    } else if (keys['c'] || keys['control']) {
      velY = -12 * boost
    } else if (playerGroup.position.y > 0.1) {
      velY = Math.sin(t * 2.5) * 0.35 // Smooth Hover
    } else {
      velY = 0
      playerGroup.position.y = 0
    }
    playerGroup.position.y = THREE.MathUtils.clamp(playerGroup.position.y + velY * dt, 0, 48)

    const airborne = playerGroup.position.y > 0.2
    flameL.visible = airborne
    flameR.visible = airborne
    torso.rotation.x = airborne && isMoving ? (boost > 1 ? 0.85 : 0.45) : isMoving ? 0.1 : 0
    armL.rotation.x = airborne && isMoving ? -0.5 : isMoving ? Math.sin(t * 9) * 0.5 : 0
    armR.rotation.x = comboTimer > 0 ? -1.4 : airborne && isMoving ? -0.5 : isMoving ? -Math.sin(t * 9) * 0.5 : 0
    legL.rotation.x = airborne ? 0.15 : isMoving ? -Math.sin(t * 9) * 0.5 : 0
    legR.rotation.x = airborne ? -0.1 : isMoving ? Math.sin(t * 9) * 0.5 : 0

    if (comboTimer > 0) {
      comboTimer -= dt
      if (comboTimer <= 0) nanoBlade.visible = false
    }
    if (unibeamTimer > 0) {
      unibeamTimer -= dt
      if (unibeamTimer <= 0) unibeamMesh.visible = false
    }

    // Update Bolts
    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i]
      b.life -= dt
      if (b.homing && drones.length > 0) {
        const target = drones[0].mesh.position
        const desired = target.clone().sub(b.mesh.position).normalize().multiplyScalar(32)
        b.vel.lerp(desired, 0.12)
      }
      b.mesh.position.addScaledVector(b.vel, dt)

      let hit = false
      for (let j = drones.length - 1; j >= 0; j--) {
        if (b.mesh.position.distanceTo(drones[j].mesh.position) < 1.3) {
          damageDrone(j, b.dmg)
          hit = true
          break
        }
      }
      if (hit || b.life <= 0) {
        scene.remove(b.mesh)
        bolts.splice(i, 1)
      }
    }

    // Update Drones (Gentle orbit/approach, non-lethal)
    for (const d of drones) {
      d.mesh.rotation.y += dt * 2
      const toPlayer = playerGroup.position.clone().sub(d.mesh.position)
      if (toPlayer.length() > 7) {
        d.mesh.position.addScaledVector(toPlayer.normalize(), dt * 3.2)
      }
    }

    // Update Sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]
      s.life -= dt
      s.mesh.position.addScaledVector(s.vel, dt)
      s.vel.y -= 14 * dt
      s.mesh.scale.setScalar(Math.max(0.01, s.life * 2))
      if (s.life <= 0) {
        scene.remove(s.mesh)
        sparks.splice(i, 1)
      }
    }

    if (hudAlt) hudAlt.textContent = `${playerGroup.position.y.toFixed(1)}m`

    // Cinematic Third-Person Camera
    const camDist = airborne && boost > 1 ? 7.5 : 5.8
    const camPos = new THREE.Vector3(
      playerGroup.position.x - Math.sin(yaw) * camDist * Math.cos(pitch),
      playerGroup.position.y + 1.8 + Math.sin(pitch) * camDist,
      playerGroup.position.z - Math.cos(yaw) * camDist * Math.cos(pitch)
    )
    camera.position.lerp(camPos, 0.15)
    camera.lookAt(playerGroup.position.x, playerGroup.position.y + 1.3, playerGroup.position.z)

    renderer.render(scene, camera)
  }
  animate()
}
