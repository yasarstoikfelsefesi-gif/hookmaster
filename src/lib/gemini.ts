import { GoogleGenerativeAI } from "@google/generative-ai";

// Google Gemini API entegrasyonu
const API_KEY = "AIzaSyC9sJpvum8jbQW9wPjUmTsjhzrRVNad1xQ";
const genAI = new GoogleGenerativeAI(API_KEY);

interface AIResponse {
  platform: string;
  versions: {
    id: string;
    title: string;
    content: string;
    hashtags: string[];
    engagement: {
      hook: string;
      callToAction: string;
    };
  }[];
}

export async function generateContent(inputText: string, platform: string, templateModifier: string = "", modelName: string = "gemini-3.1-pro-preview"): Promise<AIResponse> {
  try {
    // API anahtarını kontrol et
    if (!API_KEY) {
      throw new Error("API anahtarı tanımlı değil.");
    }

    console.log("Google Gemini API çağrısı başlıyor...", { 
      platform, 
      textLength: inputText.length,
      apiKeyLength: API_KEY.length,
      apiKeyStart: API_KEY.substring(0, 10) + "..."
    });
    
    const prompt = `
Bu metni analiz et ve ${platform} platformu için en etkileyici, viral olma potansiyeli yüksek 3 farklı versiyon oluştur.

Metin: "${inputText}"

Platform: ${platform}

${templateModifier ? `ÖZEL ŞABLON TALİMATI: ${templateModifier}` : ""}

KRİTİK KURAL: Her versiyonun hook'u MUTLAKA farklı olmalı! Aşağıdaki hook formüllerinden farklı olanları kullan:

NEGATİF HOOK'LAR:
- "Neden kimse ... söylemiyor?"
- "Asla ... yapmayın!"
- "Yanılıyorsunuz, çünkü..."
- "Bu büyük bir hata..."
- "Herkesin yanlış bildiği..."

SAYI HOOK'LARI:
- "%87 oranında..."
- "Sadece 24 saat içinde..."
- "3 basit adımda..."
- "10 kat daha fazla..."
- "2 kat daha hızlı..."

MERAK HOOK'LARI:
- "Sırrı öğrenmek ister misiniz?"
- "Kimse bilmiyor ki..."
- "Bu yöntemi duydunuz mu?"
- "Neden ...?"
- "Acaba ..."

FAYDA HOOK'LARI:
- "Bu yöntemle ..."
- "İşte size ..."
- "Şunları kazanacaksın..."
- "Hayatınız değişecek..."
- "Zaman kazanacaksın..."

HİKAYE HOOK'LARI:
- "Geçenlerde yaşadım..."
- "Bana şunu söylediler..."
- "İlk deneyimimde..."
- "Bir müşterim..."
- "Dün öğrendim..."

TARTIŞMALI HOOK'LARI:
- "Yanılıyorsunuz..."
- "Aslında tam tersi..."
- "Bu saçma..."
- "Kimse kabul etmiyor ki..."
- "Popüler görüş yanlış..."

Lütfen şu JSON formatında yanıt ver:
{
  "platform": "${platform}",
  "versions": [
    {
      "id": "version_1",
      "title": "Kısa ve dikkat çekici başlık",
      "content": "Ana içerik metni",
      "hashtags": ["hashtag1", "hashtag2", "hashtag3"],
      "engagement": {
        "hook": "Dikkat çekici opening",
        "callToAction": "Eyleme çağrı mesajı"
      }
    },
    {
      "id": "version_2", 
      "title": "Alternatif başlık",
      "content": "Farklı içerik yaklaşımı",
      "hashtags": ["hashtag1", "hashtag2", "hashtag3"],
      "engagement": {
        "hook": "Başka bir hook",
        "callToAction": "Farklı call to action"
      }
    },
    {
      "id": "version_3",
      "title": "Üçüncü başlık seçeneği", 
      "content": "Tamamen farklı yaklaşım",
      "hashtags": ["hashtag1", "hashtag2", "hashtag3"],
      "engagement": {
        "hook": "Son hook seçeneği",
        "callToAction": "Son call to action"
      }
    }
  ]
}

Önemli notlar:
- Sadece JSON formatında yanıt ver, başka hiçbir metin ekleme
- ${platform} platformunun özelliklerine uygun içerik üret
- Her versiyon farklı bir yaklaşım sunmalı
- Hashtag'ler platforma uygun olmalı
- KRİTİK: Her versiyonun hook'u MUTLAKA FARKLI olmalı! Yukarıdaki hook formüllerinden farklı kategorilerden seç
- Call to action'lar da farklı olmalı: "Yorumlarda...", "Paylaşın...", "Etiketleyin...", "Hemen deneyin..."
- Başlıklar da çeşitli olmalı: emoji'li, sorulu, sayılı, şok edici
`;

    console.log("Prompt hazır, Google Gemini API çağrısı yapılıyor...");
    console.log("Kullanılan model:", modelName);
    
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const responseText = response.text();
      
      console.log("Google Gemini yanıtı alındı:", responseText.substring(0, 200));
      
      // JSON'ı temizle ve parse et
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        console.error("JSON bulunamadı, tam yanıt:", responseText);
        throw new Error("AI yanıtında JSON bulunamadı");
      }
      
      const parsed = JSON.parse(jsonMatch[0]);
      console.log("JSON başarıyla parse edildi");
      
      return parsed as AIResponse;
      
    } catch (apiError) {
      console.error("Google Gemini API çağrı hatası:", apiError);
      
      // API spesifik hataları kontrol et
      if (apiError instanceof Error) {
        const errorMessage = apiError.message.toLowerCase();
        
        if (errorMessage.includes("api key") || errorMessage.includes("unauthorized")) {
          throw new Error("API anahtarı geçersiz. Google AI Studio'dan yeni anahtar alın.");
        }
        if (errorMessage.includes("quota") || errorMessage.includes("limit")) {
          throw new Error("API kotası aşıldı. Daha sonra tekrar deneyin.");
        }
        if (errorMessage.includes("model") || errorMessage.includes("not found")) {
          throw new Error(`Model bulunamadı: ${modelName}. Google AI Studio'da model erişimini kontrol edin.`);
        }
        if (errorMessage.includes("permission") || errorMessage.includes("forbidden")) {
          throw new Error("API erişim izni yok. Google AI Studio'da projenizi kontrol edin.");
        }
      }
      
      throw apiError;
    }
    
  } catch (error) {
    console.error("Google Gemini API hatası detayı:", error);
    
    if (error instanceof Error) {
      // Google Gemini spesifik hataları
      if (error.message.includes("API key")) {
        throw new Error("API anahtarı geçersiz. Lütfen Google AI anahtarını kontrol edin.");
      }
      if (error.message.includes("quota")) {
        throw new Error("API kotası aşıldı. Lütfen daha sonra tekrar deneyin.");
      }
      if (error.message.includes("model")) {
        throw new Error("Model bulunamadı. Lütfen API yapılandırmasını kontrol edin.");
      }
      
      throw new Error(`Google Gemini Hatası: ${error.message}`);
    }
    
    // Fallback: Mock veri döndür
    console.log("API başarısız, mock veri kullanılıyor...");
    
    const hooks = [
      "Bu yöntemi denediniz mi?",
      "Sırrı öğrenmek ister misiniz?",
      "Neden kimse bunu söylemiyor?",
      "Asla yapmayın!",
      "%87 oranında başarı",
      "İşte size fırsat!"
    ];
    
    const callToActions = [
      "Yorumlarda düşüncelerinizi bekliyorum!",
      "Paylaşın ve arkadaşlarınızı etiketleyin!",
      "Hemen deneyin ve sonuçları görün!",
      "Beğenmeyi unutmayın!",
      "Kaydedin daha sonra izleyin!"
    ];
    
    const mockData: AIResponse = {
      platform: platform,
      versions: [
        {
          id: "version_1",
          title: "🚀 ${platform} için İçerik Stratejisi",
          content: inputText.substring(0, 200) + "...",
          hashtags: ["contentcreator", "digitalmarketing", platform.toLowerCase().replace(" ", "")],
          engagement: {
            hook: hooks[0],
            callToAction: callToActions[0]
          }
        },
        {
          id: "version_2", 
          title: "✨ ${platform} Trend İçeriği",
          content: inputText.substring(0, 150) + "...",
          hashtags: ["trending", "viral", platform.toLowerCase().replace(" ", "")],
          engagement: {
            hook: hooks[1],
            callToAction: callToActions[1]
          }
        },
        {
          id: "version_3",
          title: "🎯 ${platform} Optimizasyonu", 
          content: inputText.substring(0, 180) + "...",
          hashtags: ["optimization", "growth", platform.toLowerCase().replace(" ", "")],
          engagement: {
            hook: hooks[2],
            callToAction: callToActions[2]
          }
        }
      ]
    };
    
    return mockData;
  }
}
