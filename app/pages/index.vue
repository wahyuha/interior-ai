<script setup lang="ts">
const themes = [
  { id: 'minimalist', name: 'Minimalist', prompt: 'minimalist interior design, clean lines, neutral colors, simple furniture' },
  { id: 'scandinavian', name: 'Scandinavian', prompt: 'scandinavian interior design, light wood, white walls, cozy textiles, hygge' },
  { id: 'modern', name: 'Modern', prompt: 'modern interior design, sleek furniture, contemporary style, elegant' },
  { id: 'industrial', name: 'Industrial', prompt: 'industrial interior design, exposed brick, metal accents, raw materials' },
  { id: 'japandi', name: 'Japandi', prompt: 'japandi interior design, japanese minimalism, scandinavian warmth, natural materials' },
  { id: 'bohemian', name: 'Bohemian', prompt: 'bohemian interior design, eclectic, colorful textiles, plants, artistic' },
  { id: 'tropical', name: 'Tropical', prompt: 'tropical interior design, natural materials, rattan, palm plants, relaxed coastal' },
  { id: 'luxury', name: 'Luxury', prompt: 'luxury interior design, high-end furniture, marble, gold accents, sophisticated' },
]

const selectedTheme = ref(themes[0])
const uploadedImage = ref<string | null>(null)
const uploadedFile = ref<File | null>(null)
const generatedImage = ref<string | null>(null)
const isLoading = ref(false)
const error = ref<string | null>(null)

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    processFile(file)
  }
}

const handleDrop = (event: DragEvent) => {
  event.preventDefault()
  const file = event.dataTransfer?.files?.[0]
  if (file) {
    processFile(file)
  }
}

const processFile = (file: File) => {
  if (!file.type.startsWith('image/')) {
    error.value = 'Please upload an image file'
    return
  }
  uploadedFile.value = file
  const reader = new FileReader()
  reader.onload = (e) => {
    uploadedImage.value = e.target?.result as string
  }
  reader.readAsDataURL(file)
  generatedImage.value = null
  error.value = null
}

const handleDragOver = (event: DragEvent) => {
  event.preventDefault()
}

const clearImage = () => {
  uploadedImage.value = null
  uploadedFile.value = null
  generatedImage.value = null
  error.value = null
}

const generateDesign = async () => {
  if (!uploadedImage.value) return
  
  isLoading.value = true
  error.value = null
  
  try {
    const response = await $fetch('/api/generate', {
      method: 'POST',
      body: {
        image: uploadedImage.value,
        prompt: selectedTheme.value.prompt,
        theme: selectedTheme.value.name,
      }
    })
    
    generatedImage.value = response.imageUrl
  } catch (e: any) {
    error.value = e.data?.message || 'Failed to generate design. Please try again.'
    console.error(e)
  } finally {
    isLoading.value = false
  }
}

const downloadImage = () => {
  if (!generatedImage.value) return
  const link = document.createElement('a')
  link.href = generatedImage.value
  link.download = `interior-ai-${selectedTheme.value.id}-${Date.now()}.png`
  link.click()
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
    <!-- Header -->
    <header class="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
      <div class="max-w-6xl mx-auto px-4 py-4">
        <h1 class="text-2xl font-bold text-indigo-600">🏠 Interior AI</h1>
        <p class="text-gray-500 text-sm">Transform your room with AI-powered design</p>
      </div>
    </header>

    <main class="max-w-6xl mx-auto px-4 py-8">
      <!-- Theme Selection -->
      <section class="mb-8">
        <h2 class="text-lg font-semibold mb-4">1. Choose a Style</h2>
        <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          <button
            v-for="theme in themes"
            :key="theme.id"
            @click="selectedTheme = theme"
            :class="[
              'px-4 py-3 rounded-xl text-sm font-medium transition-all',
              selectedTheme.id === theme.id
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            ]"
          >
            {{ theme.name }}
          </button>
        </div>
      </section>

      <!-- Upload & Result Grid -->
      <div class="grid md:grid-cols-2 gap-8">
        <!-- Upload Section -->
        <section>
          <h2 class="text-lg font-semibold mb-4">2. Upload Your Room</h2>
          <div
            v-if="!uploadedImage"
            @drop="handleDrop"
            @dragover="handleDragOver"
            class="card border-2 border-dashed border-gray-300 hover:border-indigo-400 
                   transition-colors cursor-pointer aspect-video flex flex-col items-center 
                   justify-center text-center"
          >
            <input
              type="file"
              accept="image/*"
              @change="handleFileUpload"
              class="hidden"
              id="file-upload"
            />
            <label for="file-upload" class="cursor-pointer">
              <div class="text-5xl mb-4">📸</div>
              <p class="text-gray-600 font-medium">Drop your image here</p>
              <p class="text-gray-400 text-sm mt-1">or click to browse</p>
            </label>
          </div>

          <div v-else class="card relative aspect-video overflow-hidden">
            <img
              :src="uploadedImage"
              alt="Uploaded room"
              class="w-full h-full object-cover rounded-lg"
            />
            <button
              @click="clearImage"
              class="absolute top-3 right-3 bg-red-500 text-white w-8 h-8 
                     rounded-full flex items-center justify-center hover:bg-red-600"
            >
              ✕
            </button>
            <div class="absolute bottom-3 left-3 bg-black/60 text-white px-3 py-1 
                        rounded-full text-sm">
              Original
            </div>
          </div>
        </section>

        <!-- Result Section -->
        <section>
          <h2 class="text-lg font-semibold mb-4">3. Generated Design</h2>
          <div class="card aspect-video flex items-center justify-center overflow-hidden relative">
            <div v-if="isLoading" class="text-center">
              <div class="animate-spin text-4xl mb-3">🎨</div>
              <p class="text-gray-500">Generating your {{ selectedTheme.name }} design...</p>
              <p class="text-gray-400 text-sm mt-1">This may take 20-40 seconds</p>
            </div>
            
            <div v-else-if="generatedImage">
              <img
                :src="generatedImage"
                alt="Generated design"
                class="w-full h-full object-cover rounded-lg"
              />
              <div class="absolute bottom-3 left-3 bg-indigo-600 text-white px-3 py-1 
                          rounded-full text-sm">
                {{ selectedTheme.name }}
              </div>
              <button
                @click="downloadImage"
                class="absolute bottom-3 right-3 bg-white text-gray-700 px-3 py-1 
                       rounded-full text-sm hover:bg-gray-100 flex items-center gap-1"
              >
                ⬇️ Download
              </button>
            </div>
            
            <div v-else class="text-center text-gray-400">
              <div class="text-5xl mb-3">✨</div>
              <p>Your redesigned room will appear here</p>
            </div>
          </div>
        </section>
      </div>

      <!-- Error Message -->
      <div v-if="error" class="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600">
        {{ error }}
      </div>

      <!-- Generate Button -->
      <div class="mt-8 text-center">
        <button
          @click="generateDesign"
          :disabled="!uploadedImage || isLoading"
          class="btn-primary text-lg px-12 py-4"
        >
          {{ isLoading ? 'Generating...' : '✨ Generate Design' }}
        </button>
      </div>
    </main>

    <!-- Footer -->
    <footer class="border-t mt-16 py-8 text-center text-gray-400 text-sm">
      Powered by AI • Built with Nuxt 3
    </footer>
  </div>
</template>
