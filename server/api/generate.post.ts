import Replicate from 'replicate'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  
  if (!config.replicateApiToken) {
    throw createError({
      statusCode: 500,
      message: 'Replicate API token not configured',
    })
  }

  const body = await readBody(event)
  const { image, prompt, theme } = body

  if (!image) {
    throw createError({
      statusCode: 400,
      message: 'Image is required',
    })
  }

  const replicate = new Replicate({
    auth: config.replicateApiToken,
  })

  try {
    // Using adirik/interior-design model
    const output = await replicate.run(
      'adirik/interior-design:76604baddc85b1b4616e1c6475eca080da339c8875bd4996705571a87b538f76',
      {
        input: {
          image: image,
          prompt: `A ${prompt}, professional interior design photography, high quality, detailed, 8k`,
          negative_prompt: 'lowres, watermark, banner, logo, contactinfo, text, deformed, blurry, blur, out of focus, out of frame, surreal, ugly',
          num_inference_steps: 25,
          guidance_scale: 7.5,
          prompt_strength: 0.6,
        }
      }
    )

    // Output is typically an array with the image URL
    const imageUrl = Array.isArray(output) ? output[0] : output

    return {
      success: true,
      imageUrl,
      theme,
    }
  } catch (error: any) {
    console.error('Replicate API error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Failed to generate design',
    })
  }
})
