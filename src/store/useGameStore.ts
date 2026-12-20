import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import charactersData from '../data/characters.json'
import moviesData from '../data/movies_manifest.json'
import { ALL_ARMOR_VERSIONS } from '../data/ArmorVersions'
import { audioEngine } from '../engine/AudioEngine'

export type GameMode = 'cave_escape' | 'hero_lab' | 'training' | 'combat' | 'survival' | 'peaceful'
export type CameraMode = 'orbit' | 'thirdPerson' | 'eyeView'
export type CombatSubMode = '1v1' | '1v3' | '1vMany' | 'ManyvMany'
export type WorldLocation =
  | 'stark_tower_hq'
  | 'cave'
  | 'hometown'
  | 'malibu'
  | 'queens'
  | 'compound'
  | 'school'
  | 'military_base'
  | 'asgard'
  | 'wakanda'
  | 'titan'
  | 'quantum_realm'
  | 'deep_space'
  | 'knowhere'
  | 'vormir'

export type VehicleType = 'none' | 'suv' | 'supercar' | 'moto' | 'quinjet' | 'benatar' | 'helicarrier' | 'chitauri_skiff'

export interface HeroCharacter {
  id: string
  name: string
  alias: string
  faction: 'hero' | 'villain'
  role: string
  primaryColor: string
  secondaryColor: string
  accentColor: string
  metalness: number
  roughness: number
  clearcoat: number
  hasArmor?: boolean
  hasCape?: boolean
  suitUpType?: 'nanotech' | 'bezier_parts' | 'standard'
  hasJarvis?: boolean
  aiName?: string
  canFly?: boolean
  canResize?: boolean
  weapon: string
  dailyDuty?: string
  dutyLocation?: WorldLocation
  hp: number
  attack: number
  speed: number
}

export interface MovieItem {
  id: string
  title: string
  year: string
  category: string
  featuredLocation: string
  unlocks: string[]
  description: string
}

export interface FamilyMember {
  id: string
  relation: 'partner' | 'child'
  name: string
  hairColor: string
  outfitColor: string
  skinTone: string
  mood: string
}

export interface ChatMessage {
  id: string
  sender: string
  text: string
  timestamp: string
  isVoice?: boolean
}

export interface PhonePhoto {
  id: string
  caption: string
  location: string
  timestamp: string
  colorBadge: string
}

export interface CustomSuitConfig {
  helmetColor: string
  chestColor: string
  arcColor: string
  armsColor: string
  legsColor: string
  capeEnabled: boolean
  capeColor: string
  ironSpiderLegs: boolean
  metalness: number
  roughness: number
  regenerationCradleBuilt: boolean
}

export interface EnemyEntity {
  id: string
  name: string
  hp: number
  maxHp: number
  position: [number, number, number]
  color: string
  accentColor: string
  isBoss?: boolean
}

export interface SlowMoPrompt {
  active: boolean
  direction: 'up' | 'down' | 'left' | 'right'
  attackerName: string
  expiresAt: number
}

interface GameState {
  // Core Mode & Camera
  gameMode: GameMode
  combatSubMode: CombatSubMode
  cameraMode: CameraMode
  location: WorldLocation
  isNight: boolean
  activeHeroId: string
  heroScale: number // For Ant-Man / Giant-Man

  // Suit-Up
  isSuitedUp: boolean
  suitUpProgress: number // 0 to 1
  suitUpAnimating: boolean

  // Player Position & Vehicle
  playerPos: [number, number, number]
  activeVehicle: VehicleType
  summonedVehiclePos: [number, number, number] | null

  // Economy & RPG Stats
  credits: number
  companyRevenue: number
  intelligence: number
  familyHappiness: number
  level: number
  xp: number
  stamina: number
  hunger: number
  sleepiness: number
  heroHp: number
  heroMaxHp: number

  // Inventory & Shop
  inventory: Record<string, number>
  ownedVehicles: VehicleType[]
  ownedFurniture: string[]
  placedFurniture: string[]

  // Family (Partner & Children) - NO bathroom/shower!
  family: FamilyMember[]

  // Daily Duties
  completedDuties: string[]
  webShooterLevel: number

  // Smartphone & Social & Comms
  phoneOpen: boolean
  activePhoneApp: 'home' | 'starkgram' | 'comms' | 'starkpay' | 'summon' | 'mapcam' | 'music'
  musicTrack: number
  photos: PhonePhoto[]
  friends: { tag: string; name: string; affinity: number; online: boolean }[]
  chatHistory: ChatMessage[]
  activeSpeechBubble: { sender: string; text: string; expiresAt: number } | null
  micActive: boolean

  // Workshop & Training
  customSuit: CustomSuitConfig
  trainingDps: number
  trainingTotalHits: number

  // Combat & Slow-Mo & Lock-On
  enemies: EnemyEntity[]
  lockedEnemyId: string | null
  slowMo: SlowMoPrompt
  timeScale: number
  survivalWave: number
  combatScore: number

  // Hot-Plug Movies
  movies: MovieItem[]

  // Active UI Panels
  activeModal:
    | 'none'
    | 'shop'
    | 'world_map'
    | 'workshop'
    | 'family_home'
    | 'social'
    | 'duties'
    | 'movies'
    | 'museum'

  // Actions
  setGameMode: (mode: GameMode) => void
  setCombatSubMode: (sub: CombatSubMode) => void
  cycleCameraMode: () => void
  setCameraMode: (cam: CameraMode) => void
  setLocation: (loc: WorldLocation) => void
  toggleDayNight: () => void
  setActiveHero: (heroId: string) => void
  setHeroScale: (scale: number) => void
  triggerSuitUp: () => void
  setSuitUpProgress: (p: number, animating: boolean, suited: boolean) => void
  setPlayerPos: (pos: [number, number, number]) => void
  setActiveVehicle: (v: VehicleType) => void
  summonRide: (v: VehicleType) => void
  setPhoneOpen: (open: boolean) => void
  setActivePhoneApp: (app: GameState['activePhoneApp']) => void
  setMusicTrack: (track: number) => void
  setActiveModal: (modal: GameState['activeModal']) => void

  // Gameplay Actions
  addCredits: (amount: number) => void
  collectCompanyRevenue: () => void
  studyQuizSuccess: (points: number) => void
  completeDuty: (dutyId: string, rewardCredits: number) => void
  upgradeWebShooter: () => void
  cookMeal: (dishName: string) => void
  eatMeal: (withFamily: boolean) => void
  sleepRest: () => void
  playWithKidsAtPark: () => void
  giveGiftToFamily: (memberId: string) => void
  updateFamilyMember: (id: string, patch: Partial<FamilyMember>) => void
  buyItem: (itemId: string, price: number, category: 'ingredient' | 'gift' | 'furniture' | 'vehicle' | 'part') => void
  togglePlaceFurniture: (item: string) => void
  addFriendByTag: (tag: string) => void
  sendChatMessage: (sender: string, text: string, isVoice?: boolean) => void
  setMicActive: (active: boolean) => void
  takePhoto: (caption: string) => void
  updateCustomSuit: (patch: Partial<CustomSuitConfig>) => void
  buildRegenerationCradle: () => void

  // Combat & Training Actions
  spawnCombatWave: (subMode: CombatSubMode, wave?: number) => void
  damageEnemy: (enemyId: string, dmg: number) => void
  setLockedEnemy: (enemyId: string | null) => void
  triggerSlowMoAttack: () => void
  resolveSlowMoCounter: (dir: 'up' | 'down' | 'left' | 'right' | 'timeout') => void
  registerTrainingHit: (dmg: number) => void
  hotPlugMovies: (newMovies: MovieItem[]) => void

  // Cave Escape & Mark 1-85 Progression
  markTierIndex: number
  caveKills: number
  caveEscaped: boolean
  startCaveEscape: () => void
  ejectAndResetSuit: () => void

  // Blender .GLB Custom Character & Background
  customPlayerGlbUrl: string | null
  customBgGlbUrl: string | null
  setCustomPlayerGlbUrl: (url: string | null) => void
  setCustomBgGlbUrl: (url: string | null) => void

  // All Armor Versions, Helmet Reveal & Allied Squad
  selectedArmorId: string
  helmetOpen: boolean
  allies: string[]
  setSelectedArmorId: (armorId: string) => void
  toggleHelmetOpen: () => void
}

export interface MarkTierConfig {
  mark: string
  name: string
  primaryColor: string
  secondaryColor: string
  accentColor: string
  metalness: number
  roughness: number
  clearcoat: number
  killsRequired: number
  canFly: boolean
  suitType: 'standard' | 'bezier_parts' | 'nanotech'
}

export const MARK_TIERS: MarkTierConfig[] = [
  { mark: 'Mark I', name: 'Mark I (Cave Armor)', primaryColor: '#64748b', secondaryColor: '#334155', accentColor: '#f59e0b', metalness: 0.94, roughness: 0.45, clearcoat: 0.25, killsRequired: 2, canFly: false, suitType: 'standard' },
  { mark: 'Mark III', name: 'Mark III (Classic Red & Gold)', primaryColor: '#991b1b', secondaryColor: '#d4af37', accentColor: '#38bdf8', metalness: 0.92, roughness: 0.18, clearcoat: 1.0, killsRequired: 4, canFly: true, suitType: 'standard' },
  { mark: 'Mark VII', name: 'Mark VII (New York Pod)', primaryColor: '#8b1a1a', secondaryColor: '#eab308', accentColor: '#7dd3fc', metalness: 0.93, roughness: 0.16, clearcoat: 1.0, killsRequired: 6, canFly: true, suitType: 'standard' },
  { mark: 'Mark XLII', name: 'Mark XLII (Autonomous Bezier)', primaryColor: '#c9a24d', secondaryColor: '#8c1c1c', accentColor: '#7dd3fc', metalness: 0.91, roughness: 0.2, clearcoat: 0.95, killsRequired: 8, canFly: true, suitType: 'bezier_parts' },
  { mark: 'Mark L', name: 'Mark L (Bleeding Edge Nanotech)', primaryColor: '#991b1b', secondaryColor: '#eab308', accentColor: '#38bdf8', metalness: 0.95, roughness: 0.12, clearcoat: 1.0, killsRequired: 10, canFly: true, suitType: 'nanotech' },
  { mark: 'Mark LXXXV', name: 'Mark LXXXV (Endgame Nanotech)', primaryColor: '#7f1d1d', secondaryColor: '#d4af37', accentColor: '#38bdf8', metalness: 0.96, roughness: 0.1, clearcoat: 1.0, killsRequired: 13, canFly: true, suitType: 'nanotech' },
  { mark: 'Symbiote', name: 'Symbiote Superior Armor', primaryColor: '#1e293b', secondaryColor: '#94a3b8', accentColor: '#6366f1', metalness: 0.98, roughness: 0.08, clearcoat: 1.0, killsRequired: 99, canFly: true, suitType: 'nanotech' },
]

export const ALL_HEROES: HeroCharacter[] = charactersData.heroes as HeroCharacter[]
export const ALL_VILLAINS: HeroCharacter[] = charactersData.villains as HeroCharacter[]

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      gameMode: 'peaceful',
      combatSubMode: '1v1',
      cameraMode: 'thirdPerson',
      location: 'hometown',
      isNight: false,
      activeHeroId: 'iron_man_mk85',
      heroScale: 1,

      isSuitedUp: true,
      suitUpProgress: 1,
      suitUpAnimating: false,

      playerPos: [0, 0.5, 8],
      activeVehicle: 'none',
      summonedVehiclePos: null,

      credits: 25000,
      companyRevenue: 4800,
      intelligence: 120,
      familyHappiness: 88,
      level: 5,
      xp: 340,
      stamina: 95,
      hunger: 80,
      sleepiness: 15,
      heroHp: 1200,
      heroMaxHp: 1200,

      inventory: {
        'Phở Bò Ingredients': 3,
        'Bánh Mì Combo': 2,
        'Hoa Hồng & Quà Gia Đình': 2,
        'Vibranium Alloy': 4,
        'Arc Core Cell': 2,
      },
      ownedVehicles: ['suv', 'moto', 'quinjet'],
      ownedFurniture: ['Sofa Hiện Đại', 'Bàn Ăn Gia Đình', 'Giường Ngủ Master', 'Bếp Từ Thông Minh', 'Hall of Armor Pod'],
      placedFurniture: ['Sofa Hiện Đại', 'Bàn Ăn Gia Đình', 'Giường Ngủ Master', 'Bếp Từ Thông Minh'],

      family: [
        {
          id: 'partner_1',
          relation: 'partner',
          name: 'Minh Anh (Pepper)',
          hairColor: '#92400e',
          outfitColor: '#e11d48',
          skinTone: '#f5cfa0',
          mood: 'Vui vẻ & Ấm áp',
        },
        {
          id: 'child_1',
          relation: 'child',
          name: 'Bé Morgan',
          hairColor: '#78350f',
          outfitColor: '#38bdf8',
          skinTone: '#f7d7b5',
          mood: 'Háo hức đi công viên',
        },
      ],

      completedDuties: [],
      webShooterLevel: 1,

      phoneOpen: false,
      activePhoneApp: 'home',
      musicTrack: 0,
      photos: [
        {
          id: 'photo_1',
          caption: 'Buổi sáng yên bình tại Quê hương Hà Nội',
          location: 'hometown',
          timestamp: '08:30',
          colorBadge: '#38bdf8',
        },
        {
          id: 'photo_2',
          caption: 'Thử nghiệm giáp Mark 85 tại Biệt thự Malibu',
          location: 'malibu',
          timestamp: '10:15',
          colorBadge: '#d4af37',
        },
      ],
      friends: [
        { tag: 'SPIDEY#2099', name: 'Peter Parker', affinity: 92, online: true },
        { tag: 'CAP#1945', name: 'Steve Rogers', affinity: 88, online: true },
        { tag: 'THOR#ASGARD', name: 'Thor Odinson', affinity: 85, online: false },
        { tag: 'CHO#SEOUL', name: 'Dr. Helen Cho', affinity: 80, online: true },
      ],
      chatHistory: [
        {
          id: 'msg_1',
          sender: 'J.A.R.V.I.S.',
          text: 'Chào mừng trở lại, thưa Ngài. Hệ thống Mark LXXXV và mạng lưới Quê hương đang hoạt động ổn định.',
          timestamp: '08:00',
        },
        {
          id: 'msg_2',
          sender: 'Minh Anh (Pepper)',
          text: 'Hôm nay anh nhớ đưa bé Morgan ra khu vui chơi rồi về ăn cơm tối nhé!',
          timestamp: '08:15',
        },
      ],
      activeSpeechBubble: null,
      micActive: false,

      customSuit: {
        helmetColor: '#8b1a1a',
        chestColor: '#8b1a1a',
        arcColor: '#38bdf8',
        armsColor: '#d4af37',
        legsColor: '#8b1a1a',
        capeEnabled: false,
        capeColor: '#991b1b',
        ironSpiderLegs: false,
        metalness: 0.92,
        roughness: 0.18,
        regenerationCradleBuilt: false,
      },
      trainingDps: 0,
      trainingTotalHits: 0,

      enemies: [],
      lockedEnemyId: null,
      slowMo: { active: false, direction: 'right', attackerName: '', expiresAt: 0 },
      timeScale: 1,
      survivalWave: 1,
      combatScore: 0,

      movies: moviesData.movies as MovieItem[],
      activeModal: 'none',

      markTierIndex: 0,
      caveKills: 0,
      caveEscaped: false,

      customPlayerGlbUrl: null,
      customBgGlbUrl: null,
      setCustomPlayerGlbUrl: (url) => set({ customPlayerGlbUrl: url }),
      setCustomBgGlbUrl: (url) => set({ customBgGlbUrl: url }),

      selectedArmorId: 'mk85',
      helmetOpen: false,
      allies: ['captain_america', 'thor_odinson', 'spider_man_iron'],

      setSelectedArmorId: (armorId) => {
        const preset = ALL_ARMOR_VERSIONS.find((a) => a.id === armorId) || ALL_ARMOR_VERSIONS[0]
        set({
          selectedArmorId: preset.id,
          isSuitedUp: true,
          suitUpAnimating: true,
          suitUpProgress: 0,
          heroScale: preset.scaleBoost || 1,
          activeSpeechBubble: {
            sender: 'J.A.R.V.I.S.',
            text: preset.jarvisGreeting,
            expiresAt: Date.now() + 6000,
          },
        })
        audioEngine.playSuitUp()
        audioEngine.speakComms(preset.jarvisGreeting)
      },

      toggleHelmetOpen: () => set((s) => ({ helmetOpen: !s.helmetOpen })),

      startCaveEscape: () => {
        set({
          gameMode: 'cave_escape',
          location: 'cave',
          activeHeroId: 'iron_man_mk85',
          selectedArmorId: 'mk1',
          markTierIndex: 0,
          caveKills: 0,
          caveEscaped: false,
          isSuitedUp: true,
          suitUpProgress: 1,
          playerPos: [0, 0, 10],
          enemies: [
            { id: 'cave_guard_1', name: 'Ten Rings Mech Guard', hp: 320, maxHp: 320, position: [-4, 1, -4], color: '#475569', accentColor: '#f59e0b' },
            { id: 'cave_guard_2', name: 'Ten Rings Heavy Bot', hp: 320, maxHp: 320, position: [4, 1, -6], color: '#334155', accentColor: '#ef4444' },
            { id: 'cave_gate_boss', name: 'Cave Gate Mech', hp: 550, maxHp: 550, position: [0, 1.2, -12], color: '#78350f', accentColor: '#fbbf24', isBoss: true },
          ],
          lockedEnemyId: 'cave_guard_1',
        })
      },

      ejectAndResetSuit: () => {
        set({
          isSuitedUp: false,
          suitUpProgress: 0,
          markTierIndex: 0,
          caveKills: 0,
        })
      },

      setGameMode: (mode) => {
        set({ gameMode: mode, activeVehicle: 'none', slowMo: { active: false, direction: 'right', attackerName: '', expiresAt: 0 }, timeScale: 1 })
        if (mode === 'cave_escape') {
          get().startCaveEscape()
        } else if (mode === 'combat') {
          get().spawnCombatWave(get().combatSubMode, 1)
        } else if (mode === 'survival') {
          get().spawnCombatWave('1vMany', 1)
        } else if (mode === 'training') {
          set({
            enemies: [
              { id: 'bot_1', name: 'Training Bot Alpha', hp: 1000, maxHp: 1000, position: [0, 1, -8], color: '#64748b', accentColor: '#38bdf8' },
              { id: 'bot_2', name: 'Training Bot Beta', hp: 1000, maxHp: 1000, position: [-5, 1, -10], color: '#475569', accentColor: '#f59e0b' },
              { id: 'bot_3', name: 'Heavy Shield Bot', hp: 2000, maxHp: 2000, position: [5, 1, -10], color: '#334155', accentColor: '#ef4444' },
            ],
          })
        } else {
          set({ enemies: [] })
        }
      },

      setCombatSubMode: (sub) => {
        set({ combatSubMode: sub })
        if (get().gameMode === 'combat') {
          get().spawnCombatWave(sub, 1)
        }
      },

      cycleCameraMode: () => {
        const order: CameraMode[] = ['thirdPerson', 'eyeView', 'orbit']
        const next = order[(order.indexOf(get().cameraMode) + 1) % order.length]
        set({ cameraMode: next })
      },

      setCameraMode: (cam) => set({ cameraMode: cam }),

      setLocation: (loc) =>
        set({
          location: loc,
          playerPos: loc === 'stark_tower_hq' ? [0, 0.5, -24] : [0, 0.5, 8],
          activeVehicle: 'none',
          summonedVehiclePos: null,
        }),

      toggleDayNight: () => set((s) => ({ isNight: !s.isNight })),

      setActiveHero: (heroId) => {
        const found = ALL_HEROES.find((h) => h.id === heroId) || ALL_HEROES[0]
        const alliesPool = ['iron_man_mk85', 'captain_america', 'thor_odinson', 'spider_man_iron', 'black_panther', 'doctor_strange']
          .filter((id) => id !== found.id)
          .slice(0, 3)
        const isIronHero = found.hasJarvis || found.id.includes('iron') || found.id === 'war_machine'
        const greeting = isIronHero
          ? `${found.aiName || 'J.A.R.V.I.S.'}: Đã nhận diện sinh trắc học ${found.alias}. Hệ thống giáp ${found.name} đã kết nối trực tuyến!`
          : `J.A.R.V.I.S. Comms: Chào mừng ${found.name} gia nhập đội hình chiến đấu Avengers.`

        set({
          activeHeroId: found.id,
          heroHp: found.hp,
          heroMaxHp: found.hp,
          heroScale: 1,
          isSuitedUp: true,
          suitUpAnimating: true,
          suitUpProgress: 0,
          allies: alliesPool,
          activeSpeechBubble: {
            sender: found.aiName || 'J.A.R.V.I.S.',
            text: greeting,
            expiresAt: Date.now() + 5500,
          },
        })
        audioEngine.playSuitUp()
        audioEngine.speakComms(greeting)
      },

      setHeroScale: (scale) => set({ heroScale: scale }),

      triggerSuitUp: () => {
        const state = get()
        const nextSuited = !state.isSuitedUp
        const hero = ALL_HEROES.find((h) => h.id === state.activeHeroId) || ALL_HEROES[0]
        const preset = ALL_ARMOR_VERSIONS.find((a) => a.id === state.selectedArmorId)
        const jarvisLine = nextSuited
          ? preset && (hero.id.includes('iron_man') || hero.id === 'war_machine')
            ? preset.jarvisGreeting
            : `${hero.aiName || 'J.A.R.V.I.S.'}: Đang kích hoạt giáp chiến đấu cho ${hero.alias}. Lò phản ứng và vũ khí đạt 100%.`
          : `${hero.aiName || 'J.A.R.V.I.S.'}: Đã thu hồi giáp về chế độ thường phục. Hệ thống chờ lệnh của Ngài.`

        set({
          suitUpAnimating: true,
          suitUpProgress: state.isSuitedUp ? 1 : 0,
          isSuitedUp: nextSuited,
          activeSpeechBubble: {
            sender: hero.aiName || 'J.A.R.V.I.S.',
            text: jarvisLine,
            expiresAt: Date.now() + 5500,
          },
        })
        audioEngine.playSuitUp()
        audioEngine.speakComms(jarvisLine)
      },

      setSuitUpProgress: (p, animating, suited) => set({ suitUpProgress: p, suitUpAnimating: animating, isSuitedUp: suited }),

      setPlayerPos: (pos) => set({ playerPos: pos }),

      setActiveVehicle: (v) => set({ activeVehicle: v }),

      summonRide: (v) => {
        const [px, py, pz] = get().playerPos
        set({
          summonedVehiclePos: [px + 3, py, pz - 3],
          activeVehicle: v,
          phoneOpen: false,
        })
      },

      setPhoneOpen: (open) => set({ phoneOpen: open }),
      setActivePhoneApp: (app) => set({ activePhoneApp: app }),
      setMusicTrack: (track) => set({ musicTrack: track }),
      setActiveModal: (modal) => set({ activeModal: modal }),

      addCredits: (amount) => set((s) => ({ credits: s.credits + amount })),

      collectCompanyRevenue: () =>
        set((s) => ({
          credits: s.credits + s.companyRevenue,
          companyRevenue: 2400 + Math.floor(Math.random() * 1500),
          stamina: Math.max(10, s.stamina - 5),
        })),

      studyQuizSuccess: (points) =>
        set((s) => ({
          intelligence: s.intelligence + points,
          xp: s.xp + 60,
          credits: s.credits + 450,
          stamina: Math.max(10, s.stamina - 8),
        })),

      completeDuty: (dutyId, rewardCredits) =>
        set((s) => ({
          completedDuties: s.completedDuties.includes(dutyId) ? s.completedDuties : [...s.completedDuties, dutyId],
          credits: s.credits + rewardCredits,
          xp: s.xp + 120,
        })),

      upgradeWebShooter: () =>
        set((s) => {
          if (s.credits < 1200) return s
          return { credits: s.credits - 1200, webShooterLevel: s.webShooterLevel + 1 }
        }),

      cookMeal: (dishName) =>
        set((s) => {
          const inv = { ...s.inventory }
          inv[dishName] = (inv[dishName] || 0) + 1
          return {
            inventory: inv,
            stamina: Math.max(10, s.stamina - 6),
            familyHappiness: Math.min(100, s.familyHappiness + 3),
          }
        }),

      eatMeal: (withFamily) =>
        set((s) => ({
          hunger: 100,
          stamina: Math.min(100, s.stamina + 25),
          heroHp: Math.min(s.heroMaxHp, s.heroHp + 200),
          familyHappiness: withFamily ? Math.min(100, s.familyHappiness + 8) : s.familyHappiness,
        })),

      sleepRest: () =>
        set((s) => ({
          sleepiness: 0,
          stamina: 100,
          heroHp: s.heroMaxHp,
          isNight: !s.isNight,
        })),

      playWithKidsAtPark: () =>
        set((s) => ({
          familyHappiness: Math.min(100, s.familyHappiness + 10),
          stamina: Math.max(10, s.stamina - 10),
          xp: s.xp + 50,
        })),

      giveGiftToFamily: (memberId) =>
        set((s) => {
          const giftCount = s.inventory['Hoa Hồng & Quà Gia Đình'] || 0
          if (giftCount <= 0) return s
          return {
            inventory: { ...s.inventory, 'Hoa Hồng & Quà Gia Đình': giftCount - 1 },
            familyHappiness: Math.min(100, s.familyHappiness + 12),
            family: s.family.map((m) => (m.id === memberId ? { ...m, mood: 'Rất hạnh phúc ♥' } : m)),
          }
        }),

      updateFamilyMember: (id, patch) =>
        set((s) => ({
          family: s.family.map((m) => (m.id === id ? { ...m, ...patch } : m)),
        })),

      buyItem: (itemId, price, category) =>
        set((s) => {
          if (s.credits < price) return s
          const next: Partial<GameState> = { credits: s.credits - price }
          if (category === 'vehicle') {
            const v = itemId as VehicleType
            if (!s.ownedVehicles.includes(v)) next.ownedVehicles = [...s.ownedVehicles, v]
          } else if (category === 'furniture') {
            if (!s.ownedFurniture.includes(itemId)) {
              next.ownedFurniture = [...s.ownedFurniture, itemId]
              next.placedFurniture = [...s.placedFurniture, itemId]
            }
          } else {
            next.inventory = { ...s.inventory, [itemId]: (s.inventory[itemId] || 0) + 1 }
          }
          return next as GameState
        }),

      togglePlaceFurniture: (item) =>
        set((s) => ({
          placedFurniture: s.placedFurniture.includes(item)
            ? s.placedFurniture.filter((f) => f !== item)
            : [...s.placedFurniture, item],
        })),

      addFriendByTag: (tag) =>
        set((s) => {
          if (!tag.trim() || s.friends.some((f) => f.tag.toLowerCase() === tag.toLowerCase())) return s
          return {
            friends: [...s.friends, { tag: tag.toUpperCase(), name: `Hero ${tag.split('#')[0]}`, affinity: 60, online: true }],
          }
        }),

      sendChatMessage: (sender, text, isVoice) => {
        const now = new Date()
        const ts = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
        set((s) => ({
          chatHistory: [...s.chatHistory.slice(-30), { id: `m_${Date.now()}`, sender, text, timestamp: ts, isVoice }],
          activeSpeechBubble: { sender, text, expiresAt: Date.now() + 4500 },
        }))
      },

      setMicActive: (active) => set({ micActive: active }),

      takePhoto: (caption) => {
        const now = new Date()
        const ts = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
        const loc = get().location
        set((s) => ({
          photos: [
            { id: `p_${Date.now()}`, caption, location: loc, timestamp: ts, colorBadge: '#38bdf8' },
            ...s.photos,
          ],
        }))
      },

      updateCustomSuit: (patch) => set((s) => ({ customSuit: { ...s.customSuit, ...patch } })),

      buildRegenerationCradle: () =>
        set((s) => {
          if (s.credits < 3500) return s
          return {
            credits: s.credits - 3500,
            customSuit: { ...s.customSuit, regenerationCradleBuilt: true },
            heroHp: s.heroMaxHp,
            stamina: 100,
          }
        }),

      spawnCombatWave: (subMode, wave = 1) => {
        const count = subMode === '1v1' ? 1 : subMode === '1v3' ? 3 : 6
        const pool = ALL_VILLAINS
        const spawned: EnemyEntity[] = Array.from({ length: count }).map((_, idx) => {
          const v = pool[(idx + wave - 1) % pool.length]
          const angle = ((idx - (count - 1) / 2) * Math.PI) / Math.max(3, count)
          const dist = 10 + (idx % 2) * 3
          return {
            id: `enemy_${Date.now()}_${idx}`,
            name: v.name,
            hp: Math.round(v.hp * (0.6 + wave * 0.15)),
            maxHp: Math.round(v.hp * (0.6 + wave * 0.15)),
            position: [Math.sin(angle) * dist, 1.2, -Math.cos(angle) * dist],
            color: v.primaryColor,
            accentColor: v.accentColor,
            isBoss: v.id === 'thanos' || v.id === 'hela' || v.id === 'dormammu',
          }
        })
        set({
          enemies: spawned,
          lockedEnemyId: spawned[0]?.id || null,
          survivalWave: wave,
        })
      },

      damageEnemy: (enemyId, dmg) => {
        const state = get()
        const updated = state.enemies
          .map((e) => (e.id === enemyId ? { ...e, hp: Math.max(0, e.hp - dmg) } : e))
          .filter((e) => e.hp > 0)

        const defeatedCount = state.enemies.length - updated.length
        const nextKills = state.gameMode === 'cave_escape' ? state.caveKills + defeatedCount : state.caveKills
        let nextTier = state.markTierIndex
        if (state.gameMode === 'cave_escape') {
          while (nextTier < MARK_TIERS.length - 1 && nextKills >= MARK_TIERS[nextTier].killsRequired) {
            nextTier += 1
          }
        }

        const justUpgraded = nextTier > state.markTierIndex

        set({
          enemies: updated,
          lockedEnemyId: updated.some((e) => e.id === state.lockedEnemyId) ? state.lockedEnemyId : updated[0]?.id || null,
          combatScore: state.combatScore + defeatedCount * 500,
          credits: state.credits + defeatedCount * 350,
          xp: state.xp + defeatedCount * 80,
          caveKills: nextKills,
          markTierIndex: nextTier,
          suitUpAnimating: justUpgraded ? true : state.suitUpAnimating,
          suitUpProgress: justUpgraded ? 0 : state.suitUpProgress,
          isSuitedUp: justUpgraded ? true : state.isSuitedUp,
        })

        if (updated.length === 0 && state.gameMode === 'cave_escape') {
          const escapedNow = !state.caveEscaped
          setTimeout(() => {
            const cur = get()
            if (cur.gameMode === 'cave_escape') {
              if (escapedNow) {
                set({ caveEscaped: true, location: 'malibu', playerPos: [0, 0, 10] })
              }
              cur.spawnCombatWave('1v3', cur.survivalWave + 1)
            }
          }, 1100)
        } else if (updated.length === 0 && (state.gameMode === 'survival' || state.gameMode === 'combat')) {
          const nextWave = state.survivalWave + 1
          setTimeout(() => {
            const cur = get()
            if (cur.gameMode === 'survival' || cur.gameMode === 'combat') {
              cur.spawnCombatWave(cur.gameMode === 'survival' ? '1vMany' : cur.combatSubMode, nextWave)
            }
          }, 1200)
        }
      },

      setLockedEnemy: (enemyId) => set({ lockedEnemyId: enemyId }),

      triggerSlowMoAttack: () => {
        const dirs: ('up' | 'down' | 'left' | 'right')[] = ['up', 'down', 'left', 'right']
        const dir = dirs[Math.floor(Math.random() * dirs.length)]
        const enemy = get().enemies[0]
        if (!enemy) return
        set({
          timeScale: 0.25,
          slowMo: {
            active: true,
            direction: dir,
            attackerName: enemy.name,
            expiresAt: Date.now() + 4500,
          },
        })
      },

      resolveSlowMoCounter: (dir) => {
        const state = get()
        if (!state.slowMo.active) return
        if (dir === state.slowMo.direction) {
          const targetId = state.lockedEnemyId || state.enemies[0]?.id
          if (targetId) {
            state.damageEnemy(targetId, 480)
          }
          set({
            timeScale: 1,
            combatScore: state.combatScore + 250,
            slowMo: { active: false, direction: 'right', attackerName: '', expiresAt: 0 },
          })
        } else {
          set({
            timeScale: 1,
            heroHp: Math.max(50, state.heroHp - 85),
            slowMo: { active: false, direction: 'right', attackerName: '', expiresAt: 0 },
          })
        }
      },

      registerTrainingHit: (dmg) =>
        set((s) => ({
          trainingDps: Math.round(s.trainingDps * 0.6 + dmg * 0.4),
          trainingTotalHits: s.trainingTotalHits + 1,
          xp: s.xp + 15,
        })),

      hotPlugMovies: (newMovies) =>
        set((s) => {
          const existingIds = new Set(s.movies.map((m) => m.id))
          const merged = [...s.movies]
          for (const m of newMovies) {
            if (!existingIds.has(m.id)) merged.push(m)
          }
          return { movies: merged }
        }),
    }),
    {
      name: 'avengers-game-3d-storage-v2',
      partialize: (state) => ({
        credits: state.credits,
        companyRevenue: state.companyRevenue,
        intelligence: state.intelligence,
        familyHappiness: state.familyHappiness,
        level: state.level,
        xp: state.xp,
        inventory: state.inventory,
        ownedVehicles: state.ownedVehicles,
        ownedFurniture: state.ownedFurniture,
        placedFurniture: state.placedFurniture,
        family: state.family,
        completedDuties: state.completedDuties,
        webShooterLevel: state.webShooterLevel,
        photos: state.photos,
        friends: state.friends,
        chatHistory: state.chatHistory,
        customSuit: state.customSuit,
        movies: state.movies,
        activeHeroId: state.activeHeroId,
      }),
    }
  )
)
