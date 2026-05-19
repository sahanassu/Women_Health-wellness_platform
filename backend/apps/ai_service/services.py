import requests
import json
from django.conf import settings
import os

# OpenRouter API configuration
OPENROUTER_API_KEY = os.getenv('OPENROUTER_API_KEY', settings.OPENROUTER_API_KEY)
OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1/chat/completions"

LANG_MAP = {'hi':'Hindi','kn':'Kannada','ta':'Tamil','te':'Telugu','en':'English'}

def get_health_chat_response(user_message, language='en', history=None):
    if not OPENROUTER_API_KEY:
        yield "AI service is temporarily unavailable: OpenRouter API key is missing in backend .env."
        return
    
    try:
        lang_name = LANG_MAP.get(language, 'English')
        lang_instruction = f'Always respond in {lang_name}.' if language != 'en' else ''
        system_prompt = (
            f'You are EmpowerHer, a compassionate AI womens health assistant. '
            f'{lang_instruction} '
            f'Give accurate, warm, evidence-based advice. Never diagnose. '
            f'Understand Indian health context: PCOD, ayurvedic remedies, Indian diet.'
        )
        messages = [{'role':'system','content':system_prompt}]
        if history: 
            messages.extend(history)
        messages.append({'role':'user','content':user_message})
        
        headers = {
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:3000", # Required by some OpenRouter models
            "X-Title": "EmpowerHer"
        }
        
        data = {
            "model": settings.AI_MODELS.get('chat', 'meta-llama/llama-3.1-8b-instruct:free'),
            "messages": messages,
            "max_tokens": 500
        }
        
        response = requests.post(OPENROUTER_BASE_URL, headers=headers, json=data)
        
        if response.status_code == 200:
            result = response.json()
            if 'choices' in result and len(result['choices']) > 0:
                content = result['choices'][0]['message']['content']
                yield content
            else:
                yield "I'm sorry, I couldn't generate a response. Please try again."
        else:
            print(f"OpenRouter API Error: {response.status_code} - {response.text}")
            yield "I'm having trouble connecting right now. Please try again later."
            
    except Exception as e:
        print(f"Chat Exception: {str(e)}")
        yield "I'm having trouble connecting right now. Please try again later."

def analyse_food_image(base64_image_data):
    if not OPENROUTER_API_KEY:
        return '[{"dish":"API Key Missing","calories_kcal":0,"protein_g":0,"carb_g":0,"fat_g":0}]'
    
    try:
        prompt = (
            'You are a dietitian AI specialising in Indian food. '
            'Identify all dishes in the image. Return ONLY a valid JSON array: '
            '[{"dish":"name","calories_kcal":0,"protein_g":0,"carb_g":0,"fat_g":0}]'
        )
        headers = {
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "Content-Type": "application/json"
        }
        
        data = {
            "model": settings.AI_MODELS.get('food_vision', 'google/gemini-flash-1.5'),
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": prompt},
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:image/jpeg;base64,{base64_image_data}"
                            }
                        }
                    ]
                }
            ],
            "max_tokens": 500
        }
        
        response = requests.post(OPENROUTER_BASE_URL, headers=headers, json=data)
        
        if response.status_code == 200:
            result = response.json()
            return result['choices'][0]['message']['content']
        else:
            print(f"Food Vision API Error: {response.status_code} - {response.text}")
            return '[{"dish":"Analysis failed","calories_kcal":0,"protein_g":0,"carb_g":0,"fat_g":0}]'
            
    except Exception as e:
        print(f"Food Vision Exception: {str(e)}")
        return '[{"dish":"Unknown","calories_kcal":200,"protein_g":10,"carb_g":30,"fat_g":5}]'

def analyse_mood_patterns(mood_logs_json, language='en'):
    if not OPENROUTER_API_KEY:
        return "AI analysis is currently unavailable because the API key is not configured in the backend .env file."
    
    try:
        lang_name = LANG_MAP.get(language, 'English')
        prompt = (
            f'Analyse these mood logs and find patterns in {lang_name}. '
            f'Look for: weekly patterns, pre-menstrual dips, triggers. '
            f'Return a warm, compassionate 3-sentence insight. Data: {mood_logs_json}'
        )
        headers = {
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "Content-Type": "application/json"
        }
        
        data = {
            "model": settings.AI_MODELS.get('analysis', 'mistralai/mistral-7b-instruct:free'),
            "messages": [{'role':'user','content':prompt}],
            "max_tokens": 300
        }
        
        response = requests.post(OPENROUTER_BASE_URL, headers=headers, json=data)
        
        if response.status_code == 200:
            result = response.json()
            return result['choices'][0]['message']['content']
        else:
            error_text = response.text
            try:
                error_json = response.json()
                if 'error' in error_json:
                    error_text = error_json['error'].get('message', error_text)
            except:
                pass
            print(f"Mood Analysis API Error: {response.status_code} - {error_text}")
            return f"API Error ({response.status_code}): {error_text}"
            
    except Exception as e:
        print(f"Mood Analysis Exception: {str(e)}")
        return f"Service Exception: {str(e)}"


