<template>
  <div class="token-page">
    <h1 class="token-h1">Design-Tokens</h1>
    <p class="token-note">
      Alle Werte werden live aus den CSS-Variablen gelesen; der Kontrast ist nach WCAG berechnet.
      Text braucht 4,5:1, Icons und Kanten 3:1. Ein Paar unter seiner Grenze ist rot markiert.
    </p>

    <h2 class="token-h2">Vorschau: Kacheln</h2>
    <div class="token-tiles">
      <div
        v-for="t in tiles"
        :key="t.key"
        class="token-tile"
        :class="'token-tile--' + t.key"
      >
        <span class="token-tile-avatar" :class="'token-tile-avatar--' + t.key">
          <v-icon color="var(--c-text-on-fill)">{{ t.icon }}</v-icon>
        </span>
        <span class="token-tile-text">
          <span class="token-tile-label">{{ t.label }}</span>
          <span class="token-tile-caption">{{ t.caption }}</span>
        </span>
      </div>
    </div>

    <h2 class="token-h2">Farben</h2>
    <table class="token-table">
      <thead>
        <tr><th>Token</th><th>Wert</th><th>Rolle</th><th>Kontrast</th></tr>
      </thead>
      <tbody>
        <tr v-for="c in colors" :key="c.name">
          <td>
            <span class="token-swatch" :style="{ background: 'var(' + c.name + ')' }"></span>
            <code>{{ c.name }}</code>
          </td>
          <td><code>{{ c.value }}</code></td>
          <td>{{ c.role }}</td>
          <td class="token-pairs">
            <span
              v-for="p in c.pairs"
              :key="p.key"
              class="token-pair"
              :class="{ 'token-pair--fail': p.fail, 'token-pair--mark': !p.text }"
              :style="p.text
                ? { background: 'var(' + p.bg + ')', color: 'var(' + p.fg + ')' }
                : { background: 'var(' + p.bg + ')', borderLeftColor: 'var(' + p.fg + ')' }"
              :title="p.fg + ' auf ' + p.bg"
            >
              {{ p.label }} {{ p.ratio }}{{ p.fail ? ' ✗' : '' }}
            </span>
          </td>
        </tr>
      </tbody>
    </table>

    <h2 class="token-h2">Schriftgrößen</h2>
    <div v-for="t in sizes" :key="t.name" class="token-row">
      <code class="token-name">{{ t.name }} = {{ t.value }}</code>
      <span :style="{ fontSize: 'var(' + t.name + ')' }">Wohnzimmer 21,5 °C</span>
    </div>

    <h2 class="token-h2">Abstände</h2>
    <div v-for="t in spaces" :key="t.name" class="token-row">
      <code class="token-name">{{ t.name }} = {{ t.value }}</code>
      <span class="token-bar" :style="{ width: 'var(' + t.name + ')' }"></span>
    </div>

    <h2 class="token-h2">Radien</h2>
    <div class="token-boxes">
      <div v-for="t in radii" :key="t.name" class="token-box" :style="{ borderRadius: 'var(' + t.name + ')' }">
        <code>{{ t.name }}</code><br /><code>{{ t.value }}</code>
      </div>
    </div>

    <h2 class="token-h2">Schatten</h2>
    <div class="token-boxes">
      <div v-for="t in shadows" :key="t.name" class="token-box" :style="{ boxShadow: 'var(' + t.name + ')' }">
        <code>{{ t.name }}</code>
      </div>
    </div>

    <h2 class="token-h2">Ebenen</h2>
    <div v-for="t in layers" :key="t.name" class="token-row">
      <code class="token-name">{{ t.name }} = {{ t.value }}</code>
    </div>
  </div>
</template>

<script lang="ts">
import Vue from 'vue'
import {
  COLOR_TOKENS, TYPE_TOKENS, SPACE_TOKENS, RADIUS_TOKENS, SHADOW_TOKENS, LAYER_TOKENS,
  token, contrast
} from '@/utils/tokens'

interface Pair {
  key: string;
  fg: string;
  bg: string;
  label: string;
  ratio: string;
  fail: boolean;
  /** A text pair (4.5:1); otherwise an icon or edge pair (3:1), shown as a mark. */
  text: boolean;
}

function short (name: string): string {
  return name.replace('--c-', '')
}

function pair (fg: string, bg: string, min: number): Pair {
  const r = contrast(token(fg), token(bg))
  return {
    key: fg + '|' + bg,
    fg,
    bg,
    label: short(fg) + ' / ' + short(bg),
    ratio: r === null ? '?' : r.toFixed(1).replace('.', ',') + ':1',
    fail: r !== null && r < min,
    text: min >= 4.5
  }
}

function values (names: string[]) {
  return names.map(name => ({ name, value: token(name) }))
}

export default Vue.extend({
  name: 'ColorTest',

  data: () => ({
    ready: 0,
    tiles: [
      { key: 'on', icon: 'lightbulb', label: 'Licht Küche', caption: 'an' },
      { key: 'off', icon: 'lightbulb', label: 'Licht Küche', caption: 'aus' },
      { key: 'offline', icon: 'link_off', label: 'Licht Küche', caption: 'nicht erreichbar' }
    ]
  }),

  computed: {
    colors (): Array<{ name: string; value: string; role: string; pairs: Pair[] }> {
      // eslint-disable-next-line no-unused-expressions
      this.ready
      return COLOR_TOKENS.map(c => {
        const pairs: Pair[] = []
        for (const t of c.textOn || []) {
          pairs.push(pair(t, c.name, 4.5))
        }
        if (c.min) {
          for (const s of c.shownOn || []) {
            pairs.push(pair(c.name, s, c.min))
          }
        }
        return { name: c.name, value: token(c.name), role: c.role, pairs }
      })
    },
    sizes (): Array<{ name: string; value: string }> {
      // eslint-disable-next-line no-unused-expressions
      this.ready
      return values(TYPE_TOKENS)
    },
    spaces (): Array<{ name: string; value: string }> {
      // eslint-disable-next-line no-unused-expressions
      this.ready
      return values(SPACE_TOKENS)
    },
    radii (): Array<{ name: string; value: string }> {
      // eslint-disable-next-line no-unused-expressions
      this.ready
      return values(RADIUS_TOKENS)
    },
    shadows (): Array<{ name: string; value: string }> {
      // eslint-disable-next-line no-unused-expressions
      this.ready
      return values(SHADOW_TOKENS)
    },
    layers (): Array<{ name: string; value: string }> {
      // eslint-disable-next-line no-unused-expressions
      this.ready
      return values(LAYER_TOKENS)
    }
  },

  mounted () {
    // The theme stylesheet is in by now; read the values again.
    this.$nextTick(() => { this.ready++ })
  }
})
</script>

<style lang="scss" scoped>
.token-page {
  padding: var(--sp-4);
  color: var(--c-text-high);
  background: var(--c-bg);
  font-size: var(--fs-14);
}

.token-h1 {
  font-size: var(--fs-24);
  margin-bottom: var(--sp-2);
}

.token-h2 {
  font-size: var(--fs-20);
  margin: var(--sp-5) 0 var(--sp-2);
}

.token-note {
  color: var(--c-text-medium);
  max-width: 720px;
}

.token-tiles {
  display: flex;
  gap: var(--sp-2);
  flex-wrap: wrap;
}

.token-tile {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  width: 180px;
  height: var(--kiosk-action-tile-height);
  padding: var(--sp-2);
  border-radius: var(--radius-m);
  color: var(--c-text-on-fill);
}

.token-tile--on { background: var(--c-on); }
.token-tile--off { background: var(--c-off); border: 1px solid var(--c-off-edge); }
.token-tile--offline { background: var(--c-surface-1); border: 1px solid var(--c-border); color: var(--c-text-high); }

.token-tile-avatar {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: var(--radius-full);
}

// On: filled circle. Off: outlined circle. Offline: offline fill with edge.
.token-tile-avatar--on { background: var(--v-on-darken1); }
.token-tile-avatar--off { border: 2px solid var(--c-text-on-fill); }
.token-tile-avatar--offline { background: var(--c-offline); border: 1px solid var(--c-border); }

.token-tile-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.token-tile-label { font-size: var(--fs-14); }
.token-tile-caption { font-size: var(--fs-12); }

.token-table {
  border-collapse: collapse;
  width: 100%;

  th, td {
    text-align: left;
    padding: var(--sp-1) var(--sp-2);
    border-bottom: 1px solid var(--c-surface-3);
    vertical-align: middle;
  }

  th { color: var(--c-text-medium); font-weight: normal; }
}

.token-swatch {
  display: inline-block;
  width: 20px;
  height: 20px;
  margin-right: var(--sp-2);
  vertical-align: middle;
  border: 1px solid var(--c-border);
  border-radius: var(--radius-s);
}

.token-pairs {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-1);
}

.token-pair {
  font-size: var(--fs-12);
  padding: 2px var(--sp-1);
  border-radius: var(--radius-s);
  border: 1px solid var(--c-surface-3);
  white-space: nowrap;
}

.token-pair--mark {
  color: var(--c-text-high);
  border-left-width: 6px;
}

.token-page code {
  font-size: var(--fs-12);
}

.token-pair--fail {
  outline: 2px solid var(--c-error-text);
  font-weight: bold;
}

.token-row {
  display: flex;
  align-items: center;
  gap: var(--sp-4);
  min-height: 28px;
}

.token-name {
  width: 200px;
  flex: none;
}

.token-bar {
  display: inline-block;
  height: 12px;
  background: var(--c-accent);
}

.token-boxes {
  display: flex;
  gap: var(--sp-4);
  flex-wrap: wrap;
}

.token-box {
  width: 140px;
  padding: var(--sp-3);
  background: var(--c-surface-2);
  border: 1px solid var(--c-border);
  text-align: center;
}
</style>
