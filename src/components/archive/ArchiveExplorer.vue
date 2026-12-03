<script setup lang="ts">
/**
 * ArchiveExplorer — Early-2000s Girly File Manager
 * ------------------------------------------------------------------
 * Renders the 4 key archive folders inside ARCHIVE:
 *   1. photos_backup    (first subtle anomaly: staggered load + brief flash)
 *   2. favorites_2004   (second subtle anomaly: count mismatch + FILE STILL IN USE)
 *   3. old_homepage     (triggers ACT_02_CORRUPTED)
 *   4. untitled         (unlocks hidden fragments + RESTORE LAST SESSION)
 *
 * Looks completely sweet, tidy and normal on initial open in ACT 02_SUBTLE.
 */
import { ref, onBeforeUnmount } from 'vue'
import { IMG, deco } from '../../core/assets'
import { layerAttrs } from '../../core/layers'
import { PHOTOS, FAVORITES } from '../../data/site'
import { ui, navigate } from '../../state/browser'
import { corruption, transient, openArchive, triggerRestoreLastSession, type ArchiveId } from '../../core/corruption'
import Panel from '../ui/Panel.vue'

interface FolderDef {
  id: ArchiveId
  name: string
  modified: string
  countLabel: string
  status: string
  thumb: string
  note: string
}

const FOLDERS: FolderDef[] = [
  {
    id: 'photos_backup',
    name: 'photos_backup',
    modified: '12.01.04',
    countLabel: '6 files',
    status: 'OK',
    thumb: IMG.photos.kitten.thumb,
    note: 'camera roll backup from autumn 2004',
  },
  {
    id: 'favorites_2004',
    name: 'favorites_2004',
    modified: '11.24.04',
    countLabel: '12 files',
    status: 'OK',
    thumb: IMG.covers.starlight.thumb,
    note: 'saved music, movies & pretty pictures',
  },
  {
    id: 'old_homepage',
    name: 'old_homepage',
    modified: '02.14.03',
    countLabel: '4 files',
    status: 'ARCHIVED',
    thumb: IMG.hero.thumb,
    note: 'my very first homepage layout (v1.0)',
  },
  {
    id: 'untitled',
    name: 'untitled',
    modified: '--.--.--',
    countLabel: '1 file',
    status: 'READ-ONLY',
    thumb: deco('intrusion.photo-fragment').src,
    note: 'unsorted draft folder',
  },
]

const currentFolder = ref<ArchiveId | null>(null)
const revealedThumbs = ref(0)
const timers: number[] = []

function clearLocalTimers() {
  while (timers.length) clearTimeout(timers.pop())
}

function selectFolder(id: ArchiveId) {
  clearLocalTimers()
  currentFolder.value = id
  openArchive(id)

  if (id === 'photos_backup') {
    revealedThumbs.value = 0
    for (let i = 1; i <= 6; i++) {
      timers.push(window.setTimeout(() => (revealedThumbs.value = i), i * 110))
    }
  }
}

function backToRoot() {
  clearLocalTimers()
  currentFolder.value = null
}

onBeforeUnmount(() => clearLocalTimers())

// Favorites_2004 intentionally shows 6 items while header says 12,
// and item #2 pairs the title "cherry gloss" with the desk photo.
const FAV_ARCHIVE_ITEMS = [
  { title: 'starlight diary', kind: 'CD-R', img: IMG.covers.starlight.thumb, status: 'OK' },
  { title: 'butterfly letter', kind: 'CD-R', img: IMG.covers.butterfly.thumb, status: 'OK' },
  { title: 'cherry gloss', kind: 'IMAGE', img: IMG.photos.desk.thumb, status: 'IN_USE' },
  { title: 'mochi!!', kind: 'PHOTO', img: IMG.photos.kitten.thumb, status: 'OK' },
  { title: 'cotton candy night', kind: 'MOVIE', img: IMG.photos.ferris.thumb, status: 'OK' },
  { title: 'plush squad', kind: 'PHOTO', img: IMG.photos.plush.thumb, status: 'OK' },
]

function openInLightbox(photoIdx: number) {
  ui.lightbox = photoIdx
}
</script>

<template>
  <Panel
    id="archive.explorer"
    :title="currentFolder ? `ARCHIVE / ${currentFolder}` : 'MIMI_ARCHIVE_2004 — FILE EXPLORER'"
    icon="pixel.cherry"
    class="exp-panel"
  >
    <!-- Explorer path bar -->
    <div class="exp-bar">
      <button v-if="currentFolder" class="gloss-btn silver sm" data-testid="archive-back" @click="backToRoot">
        ← UP
      </button>
      <span class="exp-path">C:\MY_LITTLE_PAGE\ARCHIVE\{{ currentFolder ? currentFolder + '\\' : '' }}</span>
      <span class="exp-count">
        <template v-if="!currentFolder">4 folders</template>
        <template v-else-if="currentFolder === 'photos_backup'">6 files</template>
        <template v-else-if="currentFolder === 'favorites_2004'">
          <span data-testid="fav-count-mismatch">12 items (6 displayed)</span>
        </template>
        <template v-else-if="currentFolder === 'old_homepage'">4 files · 2003</template>
        <template v-else>1 hidden file</template>
      </span>
    </div>

    <!-- ROOT DIRECTORY: 4 archive folders -->
    <div v-if="!currentFolder" class="folder-grid" data-testid="archive-root">
      <button
        v-for="f in FOLDERS"
        :key="f.id"
        class="folder-card press"
        :class="{ visited: corruption.openedArchives.includes(f.id) }"
        :data-archive-id="f.id"
        @click="selectFolder(f.id)"
      >
        <div class="fc-top">
          <img class="fc-ico" :src="deco('intrusion.folder-pink').src" alt="" />
          <img class="fc-thumb" :src="f.thumb" alt="" />
        </div>
        <div class="fc-name">{{ f.name }}</div>
        <div class="fc-meta">
          <span>{{ f.modified }}</span>
          <span>{{ f.countLabel }}</span>
        </div>
        <div class="fc-foot">
          <span class="fc-status" :class="{ warn: f.id === 'untitled' && corruption.currentStage === 'CORRUPTED' }">
            {{ f.status }}
          </span>
          <span v-if="corruption.openedArchives.includes(f.id)" class="fc-seen">opened ✓</span>
        </div>
      </button>
    </div>

    <!-- 1. photos_backup -->
    <div v-else-if="currentFolder === 'photos_backup'" class="sub-view" data-testid="view-photos_backup">
      <p class="sub-desc">backup of my 2004 digital camera photos ♡ click any photo to zoom.</p>
      <div class="pb-grid">
        <button
          v-for="(p, i) in PHOTOS.slice(0, 6)"
          :key="p.id"
          class="pb-item"
          :class="{ loaded: i < revealedThumbs, flashing: i === 1 && transient.flashTarget === 'photos_backup.1' }"
          :data-testid="`pb-thumb-${i}`"
          @click="openInLightbox(i)"
        >
          <div class="pb-img">
            <img
              v-if="i === 1 && transient.flashTarget === 'photos_backup.1'"
              :src="deco('intrusion.butterfly-specimen').src"
              alt="transient anomaly"
              class="flash-img"
            />
            <img v-else :src="p.img.thumb" :alt="p.title" />
          </div>
          <span class="pb-name">{{ p.id }}.jpg</span>
          <small>{{ p.date }}</small>
        </button>
      </div>
    </div>

    <!-- 2. favorites_2004 -->
    <div v-else-if="currentFolder === 'favorites_2004'" class="sub-view" data-testid="view-favorites_2004">
      <p class="sub-desc">
        archived favorites list (12 saved entries) — some older thumbnails may still be indexed.
      </p>
      <div class="fav-arch-list">
        <div
          v-for="(item, i) in FAV_ARCHIVE_ITEMS"
          :key="item.title"
          class="fa-row"
          :data-testid="`fa-item-${i}`"
        >
          <img class="fa-thumb" :src="item.img" :alt="item.title" />
          <div class="fa-info">
            <strong>{{ item.title }}</strong>
            <small>{{ item.kind }} · archived 2004</small>
          </div>
          <span
            class="fa-stat"
            :class="{ busy: item.status === 'IN_USE' && transient.fileInUseActive }"
          >
            {{ item.status === 'IN_USE' && transient.fileInUseActive ? 'FILE STILL IN USE' : 'OK' }}
          </span>
        </div>
      </div>
    </div>

    <!-- 3. old_homepage -->
    <div v-else-if="currentFolder === 'old_homepage'" class="sub-view old-hp" data-testid="view-old_homepage">
      <div class="old-banner">
        <span class="old-tag">INDEX_2003.HTML · CACHED SNAPSHOT</span>
        <h2 v-bind="layerAttrs('text', 'archive.old_homepage.title')">~* WELCOME TO MY LITTLE ROOM (2003) *~</h2>
        <p>
          “i saved every single page here so it would never disappear. even when the computer turns off, the tabs stay open.”
        </p>
      </div>
      <div class="old-cards">
        <div class="old-card">
          <img :src="IMG.hero.thumb" alt="" />
          <span>layout_v1.html</span>
          <small>02.14.03 · LINKED TO ACTIVE SESSION</small>
        </div>
        <div class="old-card">
          <img :src="FAVORITES.music[0].img.thumb" alt="" />
          <span>bgm_loop.mid</span>
          <small>STILL MOUNTED</small>
        </div>
        <div class="old-card">
          <img :src="IMG.avatar.thumb" alt="" />
          <span>mimi_profile.htm</span>
          <small>DUPLICATE DETECTED</small>
        </div>
      </div>
      <div class="old-actions">
        <button class="gloss-btn sm" @click="navigate('home')">check current homepage →</button>
        <button class="gloss-btn lilac sm" @click="selectFolder('untitled')">open untitled folder →</button>
      </div>
    </div>

    <!-- 4. untitled -->
    <div v-else-if="currentFolder === 'untitled'" class="sub-view untitled-view" data-testid="view-untitled">
      <div class="un-box">
        <img class="un-img" :src="deco('intrusion.metal-heart-shard').src" alt="" />
        <div class="un-text">
          <span class="un-label">UNTITLED / READ-ONLY FRAGMENT</span>
          <p>
            “if you found this folder, you kept looking past the pretty front page.
            the last session never finished closing — all the ribbons, pearls, and prayers are still waiting inside.”
          </p>
          <p v-if="!corruption.openedArchives.includes('old_homepage')" class="un-hint">
            ♡ note: linked reference <strong>old_homepage</strong> has not been opened yet.
          </p>
          <div v-else class="un-ready-box">
            <p class="un-ready">
              ✦ cached session verified — <strong>RESTORE LAST SESSION</strong> is now ready.
            </p>
            <button class="gloss-btn" style="margin-top: 8px" @click="triggerRestoreLastSession()">
              ✧ RESTORE LAST SESSION ✧
            </button>
          </div>
        </div>
      </div>
    </div>
  </Panel>
</template>

<style scoped>
.exp-panel {
  margin-bottom: 16px;
}
.exp-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 6px 8px;
  margin-bottom: 12px;
  background: var(--pink-50);
  border: 1.5px inset var(--pink-200);
  border-radius: 6px;
  font: 700 10px var(--f-pixel);
}
.exp-path {
  flex: 1;
  min-width: 180px;
  color: var(--pink-700);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.exp-count {
  color: var(--lilac-700);
}

/* Folder Grid */
.folder-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 12px;
}
.folder-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px;
  background: linear-gradient(180deg, #fff, var(--pink-50));
  border: 2px solid var(--pink-200);
  border-radius: 10px;
  text-align: left;
  transition: transform 0.18s var(--ease-pop), border-color 0.15s, box-shadow 0.15s;
}
.folder-card:hover {
  transform: translateY(-2px);
  border-color: var(--pink-400);
  box-shadow: 0 8px 18px -10px rgba(160, 30, 100, 0.4);
}
.folder-card.visited {
  border-color: var(--lilac-300);
  background: linear-gradient(180deg, #fff, var(--lilac-50));
}
.fc-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.fc-ico {
  width: 44px;
  height: 38px;
  object-fit: contain;
}
.fc-thumb {
  width: 48px;
  height: 48px;
  border-radius: 6px;
  object-fit: cover;
  border: 2px solid #fff;
  box-shadow: 0 2px 6px rgba(130, 30, 90, 0.2);
}
.fc-name {
  font: 700 12px var(--f-pixel);
  color: var(--pink-700);
}
.fc-meta {
  display: flex;
  justify-content: space-between;
  font-size: 10.5px;
  color: var(--ink-soft);
}
.fc-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 4px;
  border-top: 1px dotted var(--pink-200);
}
.fc-status {
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--pink-100);
  border: 1px solid var(--pink-300);
  font: 700 8.5px var(--f-pixel);
  color: var(--pink-700);
}
.fc-status.warn {
  background: var(--lilac-100);
  border-color: var(--lilac-500);
  color: var(--lilac-700);
}
.fc-seen {
  font: 700 9px var(--f-pixel);
  color: var(--lilac-700);
}

/* Sub-views */
.sub-desc {
  margin: 0 0 10px;
  font-size: 11.5px;
  color: var(--ink-soft);
}
.pb-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));
  gap: 10px;
}
.pb-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 7px;
  background: #fff;
  border: 1.5px solid var(--pink-200);
  border-radius: 8px;
  opacity: 0.25;
  transform: translateY(4px);
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.pb-item.loaded {
  opacity: 1;
  transform: translateY(0);
}
.pb-item.flashing {
  border-color: var(--lilac-500);
  box-shadow: 0 0 12px rgba(151, 118, 230, 0.5);
}
.pb-img {
  width: 100%;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border-radius: 5px;
  background: var(--pink-100);
}
.pb-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.pb-img .flash-img {
  object-fit: contain;
  background: #f5f0ff;
  filter: contrast(1.15) hue-rotate(-14deg);
}
.pb-name {
  font: 700 9.5px var(--f-pixel);
  color: var(--pink-700);
}
.pb-item small {
  font-size: 9.5px;
  color: var(--ink-soft);
}

/* favorites_2004 */
.fav-arch-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.fa-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 8px;
  background: #fff;
  border: 1px solid var(--pink-200);
  border-radius: 8px;
}
.fa-thumb {
  width: 44px;
  height: 44px;
  border-radius: 6px;
  object-fit: cover;
  border: 1px solid var(--pink-300);
}
.fa-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.fa-info strong {
  font: 700 12px var(--f-puff);
  color: var(--pink-700);
}
.fa-info small {
  font-size: 10px;
  color: var(--ink-soft);
}
.fa-stat {
  padding: 2px 7px;
  border-radius: 999px;
  background: var(--pink-100);
  border: 1px solid var(--pink-300);
  font: 700 8.5px var(--f-pixel);
  color: var(--pink-700);
}
.fa-stat.busy {
  background: #ede3ff;
  border-color: var(--lilac-500);
  color: var(--lilac-700);
  animation: blink 0.9s steps(2) infinite;
}

/* old_homepage */
.old-banner {
  padding: 12px 14px;
  background: linear-gradient(135deg, #fff5fb, #efe4ff);
  border: 2px dashed var(--pink-400);
  border-radius: 10px;
  margin-bottom: 12px;
}
.old-tag {
  font: 700 9px var(--f-pixel);
  color: var(--lilac-700);
}
.old-banner h2 {
  margin: 4px 0;
  font: 700 16px var(--f-pixel);
  color: var(--pink-700);
}
.old-banner p {
  margin: 0;
  font-size: 12px;
}
.old-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}
.old-card {
  padding: 8px;
  background: #fff;
  border: 1.5px solid var(--lilac-200);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.old-card img {
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  border-radius: 4px;
}
.old-card span {
  font: 700 10px var(--f-pixel);
  color: var(--pink-700);
}
.old-card small {
  font-size: 9.5px;
  color: var(--lilac-700);
}
.old-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

/* untitled */
.un-box {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px;
  background: linear-gradient(135deg, #fbf7ff, #ffeef8);
  border: 1.5px solid var(--lilac-300);
  border-radius: 10px;
  flex-wrap: wrap;
}
.un-img {
  width: 90px;
  height: 90px;
  object-fit: contain;
  filter: drop-shadow(0 6px 12px rgba(90, 70, 140, 0.3));
}
.un-text {
  flex: 1;
  min-width: 200px;
}
.un-label {
  font: 700 9.5px var(--f-pixel);
  color: var(--lilac-700);
}
.un-text p {
  margin: 6px 0 0;
  font-size: 12px;
  line-height: 1.5;
}
.un-hint {
  color: var(--ink-soft);
}
.un-ready {
  color: var(--pink-700);
  font-weight: 700;
}
</style>
