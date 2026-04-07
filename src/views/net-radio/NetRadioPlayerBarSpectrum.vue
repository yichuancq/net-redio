<template>
  <canvas
    ref="canvasRef"
    class="player-bar-spectrum"
    aria-hidden="true"
  />
</template>

<script setup>
/**
 * 播放条内装饰性「电平」：正弦合成柱高 + 平滑插值，非 Web Audio 分析；静音时整体压低。
 */
import { ref, onMounted, onUnmounted, defineProps } from 'vue'

const props = defineProps({
  isPlaying: { type: Boolean, required: true },
  muted: { type: Boolean, required: true }
})

const canvasRef = ref(null)
let rafId = 0
const cols = 11
const rows = 8
const smooth = new Float32Array(cols)

const COL_TEAL = '#2dd4bf'
const COL_AMBER = '#fbbf24'
const COL_RED = '#ef4444'
const COL_DIM = 'rgba(255,255,255,0.08)'

function tierColor (rowFromBottom) {
  if (rowFromBottom < 3) return COL_TEAL
  if (rowFromBottom < 5) return COL_AMBER
  return COL_RED
}

/** 每列目标高度：多频正弦叠加，形成伪随机起伏 */
function columnTargetsSynthetic (t, mult) {
  const out = new Array(cols)
  for (let c = 0; c < cols; c++) {
    const phase = t * 0.0032 + c * 0.85
    const w =
      Math.sin(phase) * 0.22 +
      Math.sin(phase * 1.7 + 1.1) * 0.18 +
      Math.sin(phase * 0.35) * 0.15 +
      0.55
    out[c] = Math.max(0, Math.min(rows, w * rows * 0.92 * mult))
  }
  return out
}

/** 按父容器尺寸与高 DPR 重设 canvas，再逐列绘制圆角小块 */
function draw () {
  const canvas = canvasRef.value
  if (!canvas) return
  const wrap = canvas.parentElement
  const w = wrap ? wrap.clientWidth : 40
  const h = wrap ? wrap.clientHeight : 40
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const cw = Math.max(1, Math.floor(w * dpr))
  const ch = Math.max(1, Math.floor(h * dpr))
  if (canvas.width !== cw || canvas.height !== ch) {
    canvas.width = cw
    canvas.height = ch
  }
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.fillStyle = '#0c0e14'
  ctx.fillRect(0, 0, cw, ch)

  const padX = cw * 0.06
  const padY = ch * 0.1
  const innerW = cw - padX * 2
  const innerH = ch - padY * 2
  const gapX = Math.max(1, cw * 0.012)
  const gapY = Math.max(1, ch * 0.035)
  const colW = (innerW - gapX * (cols - 1)) / cols
  const blockH = (innerH - gapY * (rows - 1)) / rows
  const radius = Math.min(2, dpr * 1.2)

  const vol = props.muted ? 0.12 : 1
  const targets = props.isPlaying
    ? columnTargetsSynthetic(performance.now(), vol)
    : new Array(cols).fill(0)

  for (let c = 0; c < cols; c++) {
    // 一阶平滑，暂停时衰减更快
    smooth[c] += (targets[c] - smooth[c]) * (props.isPlaying ? 0.42 : 0.2)
    const activeBlocks = Math.min(
      rows,
      Math.max(0, Math.round(smooth[c]))
    )
    const x = padX + c * (colW + gapX)
    for (let r = 0; r < rows; r++) {
      const y = padY + (rows - 1 - r) * (blockH + gapY)
      const lit = r < activeBlocks
      ctx.fillStyle = lit ? tierColor(r) : COL_DIM
      roundRect(ctx, x, y, colW, blockH, radius)
      ctx.fill()
    }
  }
}

function roundRect (ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.arcTo(x + w, y, x + w, y + h, rr)
  ctx.arcTo(x + w, y + h, x, y + h, rr)
  ctx.arcTo(x, y + h, x, y, rr)
  ctx.arcTo(x, y, x + w, y, rr)
  ctx.closePath()
}

function loop () {
  rafId = requestAnimationFrame(loop)
  draw()
}

onMounted(() => {
  loop()
})

onUnmounted(() => {
  if (rafId) cancelAnimationFrame(rafId)
})
</script>

<style>
.player-bar-spectrum {
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
  vertical-align: top;
}
</style>
