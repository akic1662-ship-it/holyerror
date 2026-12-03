/** All ACT 01 site copy & content. Pure data – no components. */
import { IMG, type ImageAsset } from '../core/assets'

export const SITE = {
  domain: 'www.mimi-pearl.y2k.net',
  browserName: 'Pinkscape Navigator',
  owner: 'mimi',
}

export const PROFILE = {
  nickname: 'mimi',
  handle: '~*pinkpearl_mimi*~',
  signature: 'i keep my whole little world in here ♡',
  statusLine: 'listening to my playlist & eating strawberries',
  mood: 'sparkly',
  about:
    "hi hi! i'm mimi ♡ i'm a pisces, i love everything pink, shiny, fluffy or tiny. this site is my secret bedroom on the internet ~ i made every page myself with notepad and lots of love. take your shoes off & stay as long as you like!",
  facts: [
    ['name', 'mimi (not telling my real one!)'],
    ['birthday', 'march 3rd ♓'],
    ['location', 'my pink room :3'],
    ['blood type', 'A'],
    ['fav color', 'pink, obviously ♡'],
    ['fav food', 'strawberry shortcake'],
    ['pets', 'mochi (white kitty)'],
    ['started site', '14.02.2003'],
  ] as [string, string][],
  likes: ['glitter gel pens', 'flip phone charms', 'pearls', 'sakura season', 'plushies', 'lip gloss', 'mixtapes', 'purikura', 'ferris wheels', 'cherry soda', 'butterfly clips', 'sleepovers'],
  dislikes: ['mornings', 'spiders', 'when the dial-up disconnects', 'math homework'],
  tags: ['♡ y2k princess', 'pixel art', 'j-pop', 'cute overload', 'webdesign', 'kawaii', 'pearl collector', 'cat person', 'night owl', 'scrapbooking', 'magical girls', 'pink 4ever'],
  currently: [
    ['listening', 'starlight diary ♪'],
    ['reading', 'a shoujo manga vol. 4'],
    ['craving', 'strawberry milk'],
    ['feeling', 'super sparkly'],
  ] as [string, string][],
  survey: [
    ['if you could live anywhere?', 'inside a snow globe full of glitter'],
    ['most treasured thing?', 'my pearl phone charm from grandma'],
    ['3 words for you?', 'pink, sleepy, dreamy'],
  ] as [string, string][],
}

export const UPDATES = [
  { date: '12.03.04', text: 'added 8 new pics to PHOTOS ♡ (mochi has her own album now)', tag: 'NEW' },
  { date: '11.28.04', text: 'new playlist!! 5 songs for winter nights ~', tag: 'NEW' },
  { date: '11.20.04', text: 'redesigned the whole layout (again lol)', tag: '' },
  { date: '11.11.04', text: 'guestbook is back! pls sign it ☆', tag: '' },
  { date: '11.02.04', text: 'mochi turned 1 today!!! happy bday baby', tag: '' },
]

export type FrameStyle = 'polaroid' | 'scallop' | 'film' | 'chrome' | 'heart' | 'stamp' | 'lace'
export interface Photo {
  id: string
  img: ImageAsset
  title: string
  caption: string
  date: string
  frame: FrameStyle
  size: 's' | 'm' | 'l' | 'tall' | 'wide'
  rot: number
}
export const PHOTOS: Photo[] = [
  { id: 'desk', img: IMG.photos.desk, title: 'my desk ♡', caption: 'where the magic happens (aka where i make this site)', date: '12.01.04', frame: 'chrome', size: 'wide', rot: -1.5 },
  { id: 'kitten', img: IMG.photos.kitten, title: 'mochi!!', caption: 'my baby with her new bow. she hated it for 3 seconds', date: '11.30.04', frame: 'polaroid', size: 'm', rot: 4 },
  { id: 'phone', img: IMG.photos.phone, title: 'new phone charms', caption: 'decoed my phone with 200 rhinestones. took all night', date: '11.24.04', frame: 'scallop', size: 'tall', rot: -3 },
  { id: 'cake', img: IMG.photos.cake, title: 'birthday cake', caption: 'strawberry shortcake from the bakery near school', date: '11.02.04', frame: 'film', size: 'tall', rot: 2 },
  { id: 'ferris', img: IMG.photos.ferris, title: 'summer festival', caption: 'cotton candy + ferris wheel = perfect night', date: '08.14.04', frame: 'polaroid', size: 'wide', rot: -2.5 },
  { id: 'sakura', img: IMG.photos.sakura, title: 'sakura street', caption: 'peace!! the walk home in april', date: '04.06.04', frame: 'stamp', size: 'tall', rot: 3 },
  { id: 'plush', img: IMG.photos.plush, title: 'plush family', caption: 'everyone is here. yes they all have names', date: '03.21.04', frame: 'lace', size: 'm', rot: -4 },
  { id: 'vanity', img: IMG.photos.vanity, title: 'vanity corner', caption: 'my lip gloss collection is getting out of hand', date: '02.14.04', frame: 'heart', size: 'l', rot: 1.5 },
]

/** music-box melody tokens: note names in 8th notes, "." = rest, "|" bar */
export interface Track {
  id: string
  title: string
  artist: string
  cover: ImageAsset
  /** optional real audio file – when absent the player uses the demo synth */
  src?: string
  bpm: number
  melody: string
  bass: string
  loops: number
}
export const TRACKS: Track[] = [
  { id: 'starlight', title: 'starlight diary', artist: 'Pearl Cassette', cover: IMG.covers.starlight, bpm: 92, loops: 3,
    melody: 'E5 G5 B5 G5 C6 B5 G5 E5 | D5 F#5 A5 F#5 B5 A5 F#5 D5 | C5 E5 G5 E5 A5 G5 E5 C5 | B4 D5 G5 D5 A5 G5 F#5 D5', bass: 'E3 D3 C3 G2' },
  { id: 'butterfly', title: 'butterfly letter', artist: 'Lilac Telephone', cover: IMG.covers.butterfly, bpm: 104, loops: 3,
    melody: 'C6 . A5 G5 E5 . G5 A5 | C6 D6 C6 A5 G5 . . . | A5 . G5 E5 D5 . E5 G5 | A5 C6 A5 G5 E5 . . .', bass: 'F3 C3 D3 A2' },
  { id: 'cherry', title: 'cherry gloss', artist: 'Bubblegum Satellite', cover: IMG.covers.cherry, bpm: 120, loops: 3,
    melody: 'G5 G5 E5 C5 D5 E5 G5 . | A5 A5 G5 E5 D5 C5 D5 . | E5 G5 A5 C6 A5 G5 E5 G5 | D5 E5 D5 C5 C5 . . .', bass: 'C3 F3 A2 G2' },
  { id: 'sakura', title: 'sakura polaroid', artist: 'mimi’s mixtape', cover: IMG.photos.sakura, bpm: 80, loops: 3,
    melody: 'A5 . C6 . E6 . D6 C6 | B5 . G5 . E5 . . . | F5 . A5 . C6 . B5 A5 | G#5 . E5 . B5 . . .', bass: 'A2 E3 F3 E3' },
  { id: 'ferris', title: 'ferris wheel at 7pm', artist: 'Cotton Candy Club', cover: IMG.photos.ferris, bpm: 96, loops: 3,
    melody: 'D5 F#5 A5 D6 C#6 A5 F#5 A5 | B4 D5 F#5 B5 A5 F#5 D5 F#5 | G4 B4 D5 G5 F#5 D5 B4 D5 | A4 C#5 E5 A5 G5 E5 C#5 E5', bass: 'D3 B2 G2 A2' },
]

export interface GuestEntry {
  id: string
  name: string
  message: string
  time: string
  color: 'pink' | 'lilac' | 'blue' | 'pearl'
  sticker: string
  site?: string
  local?: boolean
}
export const GUESTBOOK: GuestEntry[] = [
  { id: 'g1', name: '~*sugarbunny*~', message: 'omg your layout is sooo cute!!! the pearls!!! can i link you? ♡', time: '12.02.04 · 11:48 pm', color: 'pink', sticker: 'glitter.heart-pink', site: 'sugarbunny.y2k.net' },
  { id: 'g2', name: 'lilac_dreamer', message: 'mochi is the cutest kitty in the whole entire world. tell her i said hi :3', time: '12.02.04 · 9:12 pm', color: 'lilac', sticker: 'glitter.butterfly-lilac' },
  { id: 'g3', name: 'xX starrgurl Xx', message: 'cherry gloss is stuck in my head 4ever now. thanks a lot lol ☆', time: '12.01.04 · 4:30 pm', color: 'blue', sticker: 'glitter.star-blue', site: 'starrgurl.page' },
  { id: 'g4', name: 'pixie♡', message: 'hiii found u from the pink webring!! ur photos are so dreamy', time: '11.30.04 · 7:05 pm', color: 'pearl', sticker: 'glossy.pearl' },
  { id: 'g5', name: 'cloudberry', message: 'how did u make the sparkly title?? teach meee', time: '11.29.04 · 2:22 pm', color: 'pink', sticker: 'pixel.sparkle' },
  { id: 'g6', name: 'milkteadiary', message: 'signing ur guestbook like i promised in class ♡ see u tmrw!!', time: '11.27.04 · 10:41 pm', color: 'lilac', sticker: 'glitter.flower-pink' },
]

export const VISITORS = [
  { name: 'sugarbunny', when: '2 min ago', from: 'pink webring', icon: 'pixel.bunny' },
  { name: 'lilac_dreamer', when: '18 min ago', from: 'guestbook', icon: 'pixel.butterfly' },
  { name: 'starrgurl', when: '1 hr ago', from: 'links', icon: 'pixel.star' },
  { name: 'pixie♡', when: '3 hrs ago', from: 'photos', icon: 'pixel.heart' },
  { name: 'cloudberry', when: 'yesterday', from: 'playlist', icon: 'pixel.cloud' },
]

export const MOODS = [
  { id: 'sparkly', label: 'sparkly', face: '✧◝(⁰▿⁰)◜✧' },
  { id: 'happy', label: 'happy', face: '(◕‿◕✿)' },
  { id: 'sleepy', label: 'sleepy', face: '(－_－) zzZ' },
  { id: 'loved', label: 'in love', face: '(♡˙︶˙♡)' },
  { id: 'hungry', label: 'hungry', face: '(っ˘ڡ˘ς)' },
]

export const FAVORITES = {
  music: [
    { title: 'starlight diary', by: 'Pearl Cassette', img: IMG.covers.starlight },
    { title: 'butterfly letter', by: 'Lilac Telephone', img: IMG.covers.butterfly },
    { title: 'cherry gloss', by: 'Bubblegum Satellite', img: IMG.covers.cherry },
  ],
  movies: [
    { title: 'Cotton Candy Summer', year: '2003', note: 'watched it 11 times', img: IMG.photos.ferris },
    { title: 'Pink Canopy Princess', year: '2004', note: 'cried at the end ok', img: IMG.hero },
  ],
  characters: [
    { name: 'mochi', role: 'real life princess', img: IMG.photos.kitten },
    { name: 'the plush squad', role: 'my roommates', img: IMG.photos.plush },
    { name: 'me as an anime girl', role: 'drawn by pixie♡', img: IMG.avatar },
  ],
  things: [
    { name: 'deco phone', img: IMG.photos.phone },
    { name: 'lip gloss stash', img: IMG.photos.vanity },
    { name: 'shortcake', img: IMG.photos.cake },
    { name: 'my desk', img: IMG.photos.desk },
  ],
  words: ['pearls', 'glitter', 'pink', 'mixtapes', 'sleepovers', 'stickers', 'ribbons', 'mochi'],
}

export const FRIEND_BUTTONS = [
  { label: 'sugarbunny', sub: '♡ y2k', a: '#ffb3dc', b: '#ff6fb8' },
  { label: 'lilac dream', sub: '☆ diary', a: '#e2d2ff', b: '#a98bff' },
  { label: 'starrgurl', sub: '★ pics', a: '#c9ecff', b: '#6fb8ff' },
  { label: 'pixie♡', sub: 'fairy', a: '#fff1b3', b: '#ffbf4d' },
  { label: 'cloudberry', sub: 'cafe', a: '#fde0ff', b: '#e384ff' },
  { label: 'milktea', sub: 'diary', a: '#ffe4d6', b: '#ff9f80' },
  { label: 'PINK RING', sub: '« ♡ »', a: '#ffd0ea', b: '#d1338a' },
]

export const BLINKIES = [
  { text: 'i ♡ pink', a: '#ff9ad5', b: '#ffd6ef' },
  { text: 'cute overload', a: '#c4a6ff', b: '#efe6ff' },
  { text: '☆ pearl girl ☆', a: '#9fd8ff', b: '#e6f6ff' },
  { text: 'mochi’s mom', a: '#ff7cc5', b: '#ffe0f2' },
  { text: 'glitter 4ever', a: '#ffcf5a', b: '#fff5cc' },
  { text: 'web princess', a: '#ff9ad5', b: '#efe6ff' },
]

export const ARCHIVE = [
  { month: 'december 2004', posts: [['12.03', 'new photos + the pearl layout'], ['12.01', 'first snow!! no pics, too cold']] },
  { month: 'november 2004', posts: [['11.28', 'winter playlist is up'], ['11.20', 'layout v5'], ['11.11', 'guestbook returns'], ['11.02', 'mochi birthday']] },
  { month: 'october 2004', posts: [['10.31', 'halloween costume (bunny again lol)'], ['10.12', 'added the favorites page']] },
  { month: 'september 2004', posts: [['09.20', 'back to school blues'], ['09.03', 'made blinkies for friends']] },
  { month: 'august 2004', posts: [['08.14', 'summer festival pics'], ['08.01', 'site turned 1.5 yrs old']] },
]
