import { useState, useEffect, useRef } from 'react'
import api from '../api/axios'

const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY
const GOOGLE_AI_KEY = import.meta.env.VITE_GOOGLE_AI_KEY

export default function FoodLogger() {
  const [activeTab, setActiveTab] = useState('search')
  const [meals, setMeals] = useState([])
  const [nutritionSummary, setNutritionSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [mealForm, setMealForm] = useState({ meal_type: 'breakfast', food_items: [], total_calories: 0 })

  // Photo Detection
  const [selectedImage, setSelectedImage] = useState(null)
  const [imageBase64, setImageBase64] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [detectedFoods, setDetectedFoods] = useState([])
  const [photoError, setPhotoError] = useState('')
  const fileInputRef = useRef(null)

  const foodDatabase = [
    { name: 'Rice', calories: 130, protein: 2.7, carb: 28, fat: 0.3 },
    { name: 'Roti', calories: 104, protein: 3.1, carb: 21, fat: 0.4 },
    { name: 'Dal', calories: 116, protein: 8, carb: 20, fat: 0.4 },
    { name: 'Vegetable Curry', calories: 85, protein: 2.5, carb: 12, fat: 3.2 },
    { name: 'Sambar', calories: 95, protein: 3.5, carb: 15, fat: 2.8 },
    { name: 'Curd', calories: 61, protein: 3.5, carb: 4.7, fat: 3.3 },
    { name: 'Salad', calories: 25, protein: 1.3, carb: 5, fat: 0.2 },
    { name: 'Buttermilk', calories: 40, protein: 1.5, carb: 5, fat: 1.5 },
    { name: 'Banana', calories: 89, protein: 1.1, carb: 23, fat: 0.3 },
    { name: 'Apple', calories: 52, protein: 0.3, carb: 14, fat: 0.2 },
    { name: 'Idli (2 pcs)', calories: 138, protein: 4, carb: 28, fat: 0.4 },
    { name: 'Dosa', calories: 168, protein: 4, carb: 30, fat: 3.7 },
    { name: 'Poha', calories: 180, protein: 3.5, carb: 36, fat: 2.5 },
    { name: 'Upma', calories: 170, protein: 4.5, carb: 30, fat: 4 },
    { name: 'Paneer (100g)', calories: 265, protein: 18, carb: 1.2, fat: 20 },
    { name: 'Egg (boiled)', calories: 78, protein: 6, carb: 0.6, fat: 5 },
    { name: 'Chicken Curry (100g)', calories: 190, protein: 18, carb: 5, fat: 10 },
    { name: 'Fish Curry (100g)', calories: 150, protein: 20, carb: 3, fat: 6 },
    { name: 'Moong Dal', calories: 105, protein: 7, carb: 18, fat: 0.4 },
    { name: 'Rajma', calories: 127, protein: 8.7, carb: 22, fat: 0.5 },
    { name: 'Chana (chickpeas)', calories: 164, protein: 8.9, carb: 27, fat: 2.6 },
    { name: 'Milk (1 glass)', calories: 149, protein: 8, carb: 12, fat: 8 },
    { name: 'Sprouts', calories: 30, protein: 2.5, carb: 5, fat: 0.2 },
    { name: 'Chapati (1 pc)', calories: 104, protein: 3.1, carb: 21, fat: 0.4 },
    { name: 'Puri (1 pc)', calories: 130, protein: 2.5, carb: 18, fat: 5.5 },
    { name: 'Bhindi Masala', calories: 70, protein: 2, carb: 10, fat: 2.8 },
    { name: 'Aloo Sabji', calories: 110, protein: 2.1, carb: 21, fat: 2.5 },
    { name: 'Palak Paneer', calories: 180, protein: 10, carb: 8, fat: 12 },
    { name: 'Biryani (1 cup)', calories: 290, protein: 10, carb: 45, fat: 8 },
    { name: 'Orange', calories: 47, protein: 0.9, carb: 12, fat: 0.1 },
    { name: 'Mango (1 cup)', calories: 107, protein: 0.8, carb: 25, fat: 0.4 },
    { name: 'Watermelon (1 cup)', calories: 46, protein: 0.9, carb: 11, fat: 0.2 },
    { name: 'Groundnuts (30g)', calories: 170, protein: 7.6, carb: 5, fat: 14 },
    { name: 'Ghee (1 tsp)', calories: 45, protein: 0, carb: 0, fat: 5 },
    { name: 'Coconut Chutney', calories: 80, protein: 1.5, carb: 5, fat: 6 },
  ]

  useEffect(() => { fetchTodayData() }, [])

  const fetchTodayData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0]
      const [mealsRes, summaryRes] = await Promise.all([
        api.get(`/fitness/meals/?date=${today}`),
        api.get('/fitness/summary/')
      ])
      setMeals(mealsRes.data)
      setNutritionSummary(summaryRes.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const addToMealLog = (food) => {
    setMealForm(prev => ({
      ...prev,
      food_items: [...prev.food_items, food],
      total_calories: prev.total_calories + food.calories
    }))
  }

  const removeFromMealLog = (index) => {
    setMealForm(prev => {
      const removed = prev.food_items[index]
      return {
        ...prev,
        food_items: prev.food_items.filter((_, i) => i !== index),
        total_calories: prev.total_calories - removed.calories
      }
    })
  }

  const submitMeal = async () => {
    try {
      await api.post('/fitness/meals/', { ...mealForm, date: new Date().toISOString().split('T')[0] })
      setMealForm({ meal_type: 'breakfast', food_items: [], total_calories: 0 })
      fetchTodayData()
    } catch (err) {
      console.error(err)
    }
  }

  // ── OPENROUTER PHOTO DETECTION ──
  // Vision-capable models to try in order (primary + fallback)
  const VISION_MODELS = [
    'google/gemma-4-26b-a4b-it:free',
    'nvidia/nemotron-nano-12b-v2-vl:free',
    'anthropic/claude-3-haiku',
  ]

  const handleImageSelect = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setDetectedFoods([])
    setPhotoError('')
    setSelectedImage(URL.createObjectURL(file))

    // Compress image to reduce base64 size (max 1024px, JPEG quality 0.7)
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      const MAX = 1024
      let w = img.width, h = img.height
      if (w > MAX || h > MAX) {
        if (w > h) { h = Math.round(h * MAX / w); w = MAX }
        else { w = Math.round(w * MAX / h); h = MAX }
      }
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, w, h)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.7)
      setImageBase64(dataUrl.split(',')[1])
    }
    img.onerror = () => {
      // Fallback to raw file read if Image fails
      const reader = new FileReader()
      reader.onloadend = () => setImageBase64(reader.result.split(',')[1])
      reader.readAsDataURL(file)
    }
    img.src = URL.createObjectURL(file)
  }

  const tryModelWithImage = async (model, apiKey, prompt, base64Data) => {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': window.location.origin,
        'X-Title': 'EmpowerHer'
      },
      body: JSON.stringify({
        model,
        max_tokens: 1000,
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: prompt },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${base64Data}`
                }
              }
            ]
          }
        ]
      })
    })

    if (!res.ok) {
      let errorDetail = `HTTP ${res.status}: ${res.statusText}`
      try {
        const errorData = await res.json()
        if (errorData.error?.message) errorDetail = errorData.error.message
      } catch (e) { /* not JSON */ }
      throw new Error(`[${model}] ${errorDetail}`)
    }

    const data = await res.json()

    if (data.error) {
      throw new Error(`[${model}] ${data.error.message || data.error.code || 'Unknown API error'}`)
    }

    const text = data.choices?.[0]?.message?.content || ''
    if (!text?.trim()) {
      throw new Error(`[${model}] Empty response`)
    }

    return text
  }

  const analyzeWithGoogle = async (apiKey, prompt, base64Data) => {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: "image/jpeg",
                  data: base64Data
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.1,
        }
      })
    })

    if (!res.ok) {
      let errorDetail = `HTTP ${res.status}: ${res.statusText}`
      try {
        const errorData = await res.json()
        if (errorData.error?.message) errorDetail = errorData.error.message
      } catch (e) { /* not JSON */ }
      throw new Error(`[Google Gemini] ${errorDetail}`)
    }

    const data = await res.json()
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || ''
    
    if (!text?.trim()) {
      throw new Error(`[Google Gemini] Empty response`)
    }

    return text
  }

  const analyzeFoodImage = async () => {
    if (!imageBase64) return
    
    const googleKey = GOOGLE_AI_KEY?.trim()
    const openRouterKey = OPENROUTER_API_KEY?.trim()
    
    if ((!googleKey || googleKey.startsWith('VITE_')) && (!openRouterKey || openRouterKey === 'your_openrouter_api_key_here' || openRouterKey.startsWith('VITE_'))) {
      setPhotoError('No API key configured. Please add VITE_GOOGLE_AI_KEY or VITE_OPENROUTER_API_KEY to your .env file.')
      return
    }
    
    setAnalyzing(true)
    setPhotoError('')
    setDetectedFoods([])
    const prompt = `You are a food nutrition analyst. Analyze the image and identify all visible food items. Return ONLY a valid JSON array with NO additional text before or after. Each item must have: name (string), calories (number), protein (number in grams), carb (number in grams), fat (number in grams).

Example format:
[{"name":"Rice","calories":130,"protein":2.7,"carb":28,"fat":0.3},{"name":"Dal","calories":116,"protein":8,"carb":20,"fat":0.4}]

Return the JSON array ONLY, no markdown, no explanations, no code blocks.`
    
    try {
      // Try Google Gemini first if key exists, then fallback to OpenRouter models
      let text = null
      let lastError = null

      if (googleKey && !googleKey.startsWith('VITE_')) {
        try {
          console.log('Trying Google Gemini API directly...')
          text = await analyzeWithGoogle(googleKey, prompt, imageBase64)
          console.log('Success with Google Gemini')
        } catch (err) {
          console.warn('Google Gemini failed:', err.message)
          lastError = err
        }
      }

      if (!text && openRouterKey && !openRouterKey.startsWith('VITE_')) {
        for (const model of VISION_MODELS) {
          try {
            console.log(`Trying model: ${model}`)
            text = await tryModelWithImage(model, openRouterKey, prompt, imageBase64)
            console.log(`Success with model: ${model}`)
            break
          } catch (modelErr) {
            console.warn(`Model ${model} failed:`, modelErr.message)
            lastError = modelErr
          }
        }
      }

      if (!text) {
        throw lastError || new Error('All vision models failed')
      }
      
      // Extract JSON array from response - handle markdown code blocks and whitespace
      let jsonMatch = text.match(/\[[\s\S]*\]/);
      
      // If not found, try to extract from markdown code blocks (```json ... ```)
      if (!jsonMatch) {
        const codeBlockMatch = text.match(/```(?:json)?\s*(\[[\s\S]*?\])\s*```/);
        if (codeBlockMatch) {
          jsonMatch = [codeBlockMatch[1]];
        }
      }
      
      // If still not found, log debug info and throw error
      if (!jsonMatch) {
        console.error('Response text:', text);
        throw new Error('No JSON array found in response. Please ensure the image shows food items clearly.')
      }
      
      text = jsonMatch[0].trim()
      
      // Parse JSON with better error handling
      let foods;
      try {
        foods = JSON.parse(text)
      } catch (parseErr) {
        console.error('JSON parse error:', parseErr);
        console.error('Attempted to parse:', text);
        throw new Error(`Failed to parse AI response as JSON: ${parseErr.message}`)
      }
      
      // Validate parsed result is an array
      if (!Array.isArray(foods)) {
        throw new Error('Response is not a JSON array')
      }
      
      // Normalize field names and validate
      foods = foods.map(food => ({
        name: food.name || food.dish || 'Unknown',
        calories: Number(food.calories || food.calories_kcal || 0),
        protein: Number(food.protein || food.protein_g || 0),
        carb: Number(food.carb || food.carbs || food.carb_g || 0),
        fat: Number(food.fat || food.fat_g || 0),
      }))
      
      if (foods.length === 0) {
        throw new Error('No food items detected in the image')
      }
      
      setDetectedFoods(foods)
    } catch (err) {
      const errorMsg = err.message || 'Unknown error occurred'
      console.error('Photo analysis error:', err)
      
      if (errorMsg.includes('Authentication') || errorMsg.includes('401') || errorMsg.includes('API key')) {
        setPhotoError('Authentication failed. Please check your OpenRouter API key.')
      } else if (errorMsg.includes('rate') || errorMsg.includes('quota') || errorMsg.includes('429')) {
        setPhotoError('API rate limit reached. Please wait a moment and try again.')
      } else if (errorMsg.includes('JSON') || errorMsg.includes('parse') || errorMsg.includes('array')) {
        setPhotoError('Could not parse AI response. Please try again with a clearer food image.')
      } else if (errorMsg.includes('Empty response') || errorMsg.includes('No food items')) {
        setPhotoError('No food items detected. Please try again with a clearer food image.')
      } else {
        // Show the actual error for easier debugging
        setPhotoError(`Analysis failed: ${errorMsg.length > 150 ? errorMsg.substring(0, 150) + '...' : errorMsg}`)
      }
    } finally {
      setAnalyzing(false)
    }
  }

  const photoTotals = detectedFoods.reduce(
    (a, f) => ({ cal: a.cal + (f.calories||0), p: a.p + (f.protein||0), c: a.c + (f.carb||0), fat: a.fat + (f.fat||0) }),
    { cal: 0, p: 0, c: 0, fat: 0 }
  )

  const filteredFoods = foodDatabase.filter(f =>
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading) return (
    <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
      <div className="text-gray-500">Loading...</div>
    </div>
  )

  return (
    <div className="bg-gradient-to-br from-rose-50 via-white to-purple-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Fitness & Nutrition</h1>
          <p className="text-gray-600 text-lg">Track your nutrition and maintain a healthy diet</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">

            {/* Tab Panel */}
            <div className="bg-white rounded-xl shadow-lg border border-rose-100">
              {/* Tab Buttons */}
              <div className="flex border-b border-gray-200">
                <button
                  onClick={() => setActiveTab('search')}
                  className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'search' ? 'border-b-2 border-rose-500 text-rose-600 bg-rose-50' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  🍽️ Search Food
                </button>
                <button
                  onClick={() => setActiveTab('photo')}
                  className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'photo' ? 'border-b-2 border-rose-500 text-rose-600 bg-rose-50' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  📸 AI Photo Detection
                </button>
              </div>

              <div className="p-6">
                {/* ── SEARCH TAB ── */}
                {activeTab === 'search' && (
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Search for food items (e.g. Rice, Dal, Paneer...)"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[480px] overflow-y-auto pr-1">
                      {filteredFoods.map((food, i) => (
                        <div key={i} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start mb-1">
                            <h3 className="font-medium text-gray-900">{food.name}</h3>
                            <span className="text-sm font-semibold text-rose-600">{food.calories} kcal</span>
                          </div>
                          <p className="text-xs text-gray-500 mb-3">
                            <span className="text-teal-600 font-medium">P: {food.protein}g</span>
                            {' · '}
                            <span className="text-amber-600 font-medium">C: {food.carb}g</span>
                            {' · '}
                            <span className="text-purple-600 font-medium">F: {food.fat}g</span>
                          </p>
                          <button
                            onClick={() => addToMealLog(food)}
                            className="w-full bg-primary text-white py-1.5 rounded text-sm hover:bg-primary-light transition-colors"
                          >
                            + Add to Log
                          </button>
                        </div>
                      ))}
                      {filteredFoods.length === 0 && (
                        <div className="col-span-2 text-center py-8 text-gray-400">
                          <span className="text-3xl block mb-2">🔍</span>
                          No results for "{searchQuery}"
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ── PHOTO DETECTION TAB ── */}
                {activeTab === 'photo' && (
                  <div className="space-y-6">
                    <p className="text-sm text-gray-500">Upload a photo of your meal and AI will detect food items and estimate their nutrition.</p>

                    {/* Upload Area */}
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-rose-300 rounded-xl p-6 text-center cursor-pointer hover:border-rose-500 hover:bg-rose-50 transition-all"
                    >
                      {selectedImage ? (
                        <img src={selectedImage} alt="Selected food" className="max-h-56 mx-auto rounded-lg object-contain" />
                      ) : (
                        <div>
                          <span className="text-5xl block mb-3">📷</span>
                          <p className="text-gray-600 font-medium">Click to upload food photo</p>
                          <p className="text-xs text-gray-400 mt-1">JPG, PNG up to 10MB</p>
                        </div>
                      )}
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageSelect}
                      />
                    </div>

                    {/* Action Buttons */}
                    {selectedImage && (
                      <div className="flex gap-3">
                        <button
                          onClick={analyzeFoodImage}
                          disabled={analyzing}
                          className="flex-1 bg-rose-500 text-white py-2.5 rounded-lg font-medium hover:bg-rose-600 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                        >
                          {analyzing ? (
                            <span className="flex items-center justify-center gap-2">
                              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                              </svg>
                              Analyzing with AI...
                            </span>
                          ) : '🔍 Detect Food & Get Nutrition'}
                        </button>
                        <button
                          onClick={() => { setSelectedImage(null); setImageBase64(null); setDetectedFoods([]); setPhotoError('') }}
                          className="px-4 py-2.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                        >
                          Clear
                        </button>
                      </div>
                    )}

                    {/* Error */}
                    {photoError && (
                      <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                        ⚠️ {photoError}
                      </div>
                    )}

                    {/* Results */}
                    {detectedFoods.length > 0 && (
                      <div className="space-y-4">
                        {/* Nutrition Summary Banner */}
                        <div className="bg-gradient-to-r from-rose-500 to-purple-600 rounded-xl p-5 text-white">
                          <h3 className="font-semibold text-lg mb-3">📊 Total Nutrition Summary</h3>
                          <div className="grid grid-cols-4 gap-3 text-center">
                            <div className="bg-white/20 rounded-lg p-3">
                              <p className="text-2xl font-bold">{Math.round(photoTotals.cal)}</p>
                              <p className="text-xs opacity-80">Calories (kcal)</p>
                            </div>
                            <div className="bg-white/20 rounded-lg p-3">
                              <p className="text-2xl font-bold">{photoTotals.p.toFixed(1)}g</p>
                              <p className="text-xs opacity-80">Protein</p>
                            </div>
                            <div className="bg-white/20 rounded-lg p-3">
                              <p className="text-2xl font-bold">{photoTotals.c.toFixed(1)}g</p>
                              <p className="text-xs opacity-80">Carbs</p>
                            </div>
                            <div className="bg-white/20 rounded-lg p-3">
                              <p className="text-2xl font-bold">{photoTotals.fat.toFixed(1)}g</p>
                              <p className="text-xs opacity-80">Fat</p>
                            </div>
                          </div>
                        </div>

                        {/* Individual Detected Items */}
                        <h4 className="font-semibold text-gray-800">Detected Food Items ({detectedFoods.length})</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {detectedFoods.map((item, i) => (
                            <div key={i} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                              <div className="flex justify-between items-start mb-1">
                                <h5 className="font-medium text-gray-900">{item.name}</h5>
                                <span className="text-sm font-bold text-rose-600">{item.calories} kcal</span>
                              </div>
                              <p className="text-xs text-gray-500 mb-3">
                                <span className="text-teal-600 font-medium">P: {item.protein}g</span>
                                {' · '}
                                <span className="text-amber-600 font-medium">C: {item.carb}g</span>
                                {' · '}
                                <span className="text-purple-600 font-medium">F: {item.fat}g</span>
                              </p>
                              <button
                                onClick={() => addToMealLog(item)}
                                className="w-full bg-rose-500 text-white py-1.5 rounded text-sm hover:bg-rose-600 transition-colors"
                              >
                                + Add to Log
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Current Meal Log */}
            {mealForm.food_items.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Current Meal Log</h2>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Meal Type</label>
                  <select
                    value={mealForm.meal_type}
                    onChange={e => setMealForm(prev => ({ ...prev, meal_type: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="snack">Snack</option>
                  </select>
                </div>
                <div className="space-y-2 mb-4">
                  {mealForm.food_items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <div>
                        <p className="font-medium text-sm">{item.name}</p>
                        <p className="text-xs text-gray-500">
                          {item.calories} kcal · P:{item.protein}g · C:{item.carb}g · F:{item.fat}g
                        </p>
                      </div>
                      <button onClick={() => removeFromMealLog(i)} className="text-red-500 hover:text-red-700 text-sm font-medium">Remove</button>
                    </div>
                  ))}
                </div>
                <div className="border-t pt-4">
                  <div className="flex justify-between items-center mb-4">
                    <span className="font-medium">Total Calories:</span>
                    <span className="text-xl font-bold text-rose-500">{mealForm.total_calories} kcal</span>
                  </div>
                  <button onClick={submitMeal} className="w-full bg-rose-500 text-white py-2 rounded-md hover:bg-rose-600 transition-colors">
                    Log Meal
                  </button>
                </div>
              </div>
            )}

            {/* Today's Meals */}
            {meals.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Today's Meals</h2>
                <div className="space-y-3">
                  {meals.map((meal, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900 capitalize">{meal.meal_type}</p>
                        <p className="text-sm text-gray-600">{meal.food_items?.length || 0} items • {meal.total_calories} kcal</p>
                      </div>
                      <span className="text-xs text-gray-400 capitalize bg-gray-100 px-2 py-1 rounded">{meal.source}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {nutritionSummary && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Nutrition Summary</h2>
                <div className="space-y-4">
                  {[
                    { label: 'Calories', value: nutritionSummary.calories, max: 2000, unit: 'kcal', color: 'bg-rose-500' },
                    { label: 'Protein', value: nutritionSummary.protein, max: 50, unit: 'g', color: 'bg-teal-500' },
                    { label: 'Carbs', value: nutritionSummary.carbs, max: 250, unit: 'g', color: 'bg-amber-500' },
                    { label: 'Fat', value: nutritionSummary.fat, max: 65, unit: 'g', color: 'bg-purple-500' },
                  ].map(({ label, value, max, unit, color }) => (
                    <div key={label}>
                      <div className="flex justify-between text-sm mb-1">
                        <span>{label}</span>
                        <span>{Math.round(value)}/{max} {unit}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className={`${color} h-2 rounded-full transition-all duration-500`}
                          style={{ width: `${Math.min((value / max) * 100, 100)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Nutrition Tips</h2>
              <div className="space-y-3">
                <div className="p-3 bg-rose-50 rounded-lg"><p className="text-sm text-gray-700"><strong>Balanced diet:</strong> Include all food groups for complete nutrition.</p></div>
                <div className="p-3 bg-teal-50 rounded-lg"><p className="text-sm text-gray-700"><strong>Hydration:</strong> Drink at least 8 glasses of water daily.</p></div>
                <div className="p-3 bg-amber-50 rounded-lg"><p className="text-sm text-gray-700"><strong>Portion control:</strong> Use smaller plates and eat slowly.</p></div>
                <div className="p-3 bg-purple-50 rounded-lg"><p className="text-sm text-gray-700"><strong>Iron-rich foods:</strong> Include spinach, dal, and rajma to prevent anemia.</p></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}