// API key loaded from environment variable (set VITE_BRIA_API_KEY in .env)
const ENV_KEY = import.meta.env.VITE_BRIA_API_KEY as string | undefined
const BASE_URL = '/bria-api'
const USER_AGENT = 'BriaSkills/1.3.0'

export function getApiKey(): string {
  return localStorage.getItem('bria_api_key') || ENV_KEY || ''
}

export function setApiKey(key: string) {
  localStorage.setItem('bria_api_key', key)
}

function headers(): Record<string, string> {
  return {
    'api_token': getApiKey(),
    'Content-Type': 'application/json',
    'User-Agent': USER_AGENT,
  }
}

async function pollStatus(requestId: string): Promise<string> {
  for (let i = 0; i < 60; i++) {
    await new Promise(r => setTimeout(r, 3000))
    const res = await fetch(`${BASE_URL}/v2/status/${requestId}`, { headers: headers() })
    const data = await res.json()
    if (data.status === 'COMPLETED') {
      return data.result?.image_url || data.result?.images?.[0]
    }
    if (data.status === 'FAILED') throw new Error(data.error || 'Generation failed')
  }
  throw new Error('Timeout waiting for result')
}

async function callApi(endpoint: string, body: object): Promise<string> {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(body),
  })

  const text = await res.text()
  if (!res.ok) throw new Error(`API error ${res.status}: ${text}`)

  let data: any
  try { data = JSON.parse(text) } catch { throw new Error('Invalid JSON response') }

  // Sync result
  if (data.result?.image_url) return data.result.image_url
  if (data.result?.images?.[0]) return data.result.images[0]

  // Async — poll by request_id
  if (data.request_id) return pollStatus(data.request_id)

  throw new Error('Unexpected response: ' + JSON.stringify(data).slice(0, 200))
}

// ─── 1. Generate ────────────────────────────────────────────────────────────
export async function generateImage(params: {
  prompt: string
  aspect_ratio?: string
  resolution?: string
  negative_prompt?: string
  num_results?: number
  seed?: number
}): Promise<string> {
  return callApi('/v2/image/generate', { sync: true, ...params })
}

// ─── 2. Remove Background ───────────────────────────────────────────────────
export async function removeBackground(imageUrl: string): Promise<string> {
  return callApi('/v2/image/edit/remove_background', { image: imageUrl })
}

// ─── 3. Replace Background ──────────────────────────────────────────────────
export async function replaceBackground(imageUrl: string, prompt: string): Promise<string> {
  return callApi('/v2/image/edit/replace_background', { image: imageUrl, prompt })
}

// ─── 4. Blur Background ─────────────────────────────────────────────────────
export async function blurBackground(imageUrl: string): Promise<string> {
  return callApi('/v2/image/edit/blur_background', { image: imageUrl })
}

// ─── 5. Erase Foreground ────────────────────────────────────────────────────
export async function eraseForeground(imageUrl: string): Promise<string> {
  return callApi('/v2/image/edit/erase_foreground', { image: imageUrl })
}

// ─── 6. Crop Foreground ─────────────────────────────────────────────────────
export async function cropForeground(imageUrl: string): Promise<string> {
  return callApi('/v2/image/edit/crop_foreground', { image: imageUrl })
}

// ─── 7. Edit Image (FIBO-Edit) ──────────────────────────────────────────────
export async function editImage(imageUrl: string, instruction: string): Promise<string> {
  return callApi('/v2/image/edit', { images: [imageUrl], instruction })
}

// ─── 8. Add Object by Text ──────────────────────────────────────────────────
export async function addObject(imageUrl: string, instruction: string): Promise<string> {
  return callApi('/v2/image/edit/add_object_by_text', { image: imageUrl, instruction })
}

// ─── 9. Replace Object by Text ──────────────────────────────────────────────
export async function replaceObject(imageUrl: string, instruction: string): Promise<string> {
  return callApi('/v2/image/edit/replace_object_by_text', { image: imageUrl, instruction })
}

// ─── 10. Erase Object by Text ───────────────────────────────────────────────
export async function eraseObject(imageUrl: string, objectName: string): Promise<string> {
  return callApi('/v2/image/edit/erase_by_text', { image: imageUrl, object_name: objectName })
}

// ─── 11. Gen Fill (Inpaint) ─────────────────────────────────────────────────
export async function genFill(imageUrl: string, maskUrl: string, prompt: string): Promise<string> {
  return callApi('/v2/image/edit/gen_fill', { image: imageUrl, mask: maskUrl, prompt })
}

// ─── 12. Erase with Mask ────────────────────────────────────────────────────
export async function eraseWithMask(imageUrl: string, maskUrl: string): Promise<string> {
  return callApi('/v2/image/edit/erase', { image: imageUrl, mask: maskUrl })
}

// ─── 13. Expand / Outpaint ──────────────────────────────────────────────────
export async function expandImage(imageUrl: string, aspect_ratio: string, prompt?: string): Promise<string> {
  return callApi('/v2/image/edit/expand', { image: imageUrl, aspect_ratio, ...(prompt ? { prompt } : {}) })
}

// ─── 14. Enhance ────────────────────────────────────────────────────────────
export async function enhanceImage(imageUrl: string): Promise<string> {
  return callApi('/v2/image/edit/enhance', { image: imageUrl })
}

// ─── 15. Upscale ────────────────────────────────────────────────────────────
export async function upscaleImage(imageUrl: string, scale: 2 | 4): Promise<string> {
  return callApi('/v2/image/edit/increase_resolution', { image: imageUrl, scale })
}

// ─── 16. Restyle ────────────────────────────────────────────────────────────
export async function restyleImage(imageUrl: string, style: string): Promise<string> {
  return callApi('/v2/image/edit/restyle', { image: imageUrl, style })
}

// ─── 17. Relight ────────────────────────────────────────────────────────────
export async function relightImage(imageUrl: string, light_type: string, light_direction: string): Promise<string> {
  return callApi('/v2/image/edit/relight', { image: imageUrl, light_type, light_direction })
}

// ─── 18. Reseason ───────────────────────────────────────────────────────────
export async function reseasonImage(imageUrl: string, season: string): Promise<string> {
  return callApi('/v2/image/edit/reseason', { image: imageUrl, season })
}

// ─── 19. Blend ──────────────────────────────────────────────────────────────
export async function blendImages(imageUrl: string, overlayUrl: string, instruction: string): Promise<string> {
  return callApi('/v2/image/edit/blend', { image: imageUrl, overlay: overlayUrl, instruction })
}

// ─── 20. Restore ────────────────────────────────────────────────────────────
export async function restoreImage(imageUrl: string): Promise<string> {
  return callApi('/v2/image/edit/restore', { image: imageUrl })
}

// ─── 21. Colorize ───────────────────────────────────────────────────────────
export async function colorizeImage(imageUrl: string, color: string): Promise<string> {
  return callApi('/v2/image/edit/colorize', { image: imageUrl, color })
}

// ─── 22. Sketch to Image ────────────────────────────────────────────────────
export async function sketchToImage(imageUrl: string, prompt?: string): Promise<string> {
  return callApi('/v2/image/edit/sketch_to_colored_image', { image: imageUrl, ...(prompt ? { prompt } : {}) })
}

// ─── 23. Lifestyle Shot ─────────────────────────────────────────────────────
export async function lifestyleShot(imageBase64: string, prompt: string): Promise<string> {
  return callApi('/v1/product/lifestyle_shot_by_text', {
    file: imageBase64,
    prompt,
    placement_type: 'automatic',
  })
}

// ─── 24. Product Integrate ──────────────────────────────────────────────────
export async function productIntegrate(
  sceneUrl: string,
  productUrl: string,
  coords: { x: number; y: number; width: number; height: number }
): Promise<string> {
  return callApi('/image/edit/product/integrate', {
    scene: sceneUrl,
    products: [{ image: productUrl, coordinates: coords }],
  })
}
