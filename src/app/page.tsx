"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Copy, Download, Share2, MessageCircle, Instagram, Music, Loader2, Linkedin, Star, TrendingUp, ChevronRight, Zap, Target, AlertCircle, BarChart3, Lightbulb } from "lucide-react";
import { generateContent } from "@/lib/gemini";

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

interface ViralTemplate {
  id: string;
  category: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  promptModifier: string;
}

const viralTemplates: ViralTemplate[] = [
  {
    id: "negative",
    category: "Negatiften Başla",
    title: "Dikkat Çekici Başlangıç",
    description: "İnsanları şok ederek veya olumsuz bir gerçeği belirterek dikkat çek",
    icon: <AlertCircle className="h-4 w-4 text-red-500" />,
    promptModifier: "İçeriği negatif bir gerçekle veya şok edici bir başlangıçla başla. 'Neden kimse ...', 'Yanılıyorsun...', 'Asla ...' gibi formüller kullan."
  },
  {
    id: "numbers",
    category: "Sayı Ver",
    title: "Spesifik Veriler",
    description: "Sayılar ve istatistiklerle güvenilirlik ve merak oluştur",
    icon: <BarChart3 className="h-4 w-4 text-blue-500" />,
    promptModifier: "İçeriğe spesifik sayılar, yüzdeler veya istatistikler ekle. '3 yöntem...', '%87 oranında...', '24 saat içinde...' gibi formüller kullan."
  },
  {
    id: "curiosity",
    category: "Merak Uyandır",
    title: "Gizemli İçerik",
    description: "Soru sormak veya gizemi koruyarak tıklama isteği yarat",
    icon: <Lightbulb className="h-4 w-4 text-yellow-500" />,
    promptModifier: "İçeriği merak uyandıran bir soru veya gizemle başla. 'Sırrı öğrenmek ister misin?', 'Neden ...', 'Kimse bilmiyor ki...' gibi formüller kullan."
  },
  {
    id: "benefit",
    category: "Fayda Odaklı",
    title: "Değer Sun",
    description: "Okuyucuya doğrudan fayda vaat ederek ilgi çek",
    icon: <Target className="h-4 w-4 text-green-500" />,
    promptModifier: "İçeriği doğrudan fayda vaadiyle başla. 'Bu yöntemle...', 'İşte ...', 'Şunları kazanacaksın...' gibi formüller kullan."
  },
  {
    id: "story",
    category: "Hikaye Anlat",
    title: "Duygusal Bağ",
    description: "Kişisel hikayelerle duygusal bağ kur ve güven oluştur",
    icon: <Zap className="h-4 w-4 text-purple-500" />,
    promptModifier: "İçeriği kişisel bir hikayeyle başla. 'Geçenlerde...', 'Bana yaşattılar...', 'İlk deneyimim...' gibi formüller kullan."
  },
  {
    id: "controversy",
    category: "Tartışmalı",
    title: "Farklı Görüş",
    description: "Popüler görüşlere karşı çıkarak tartışma yarat",
    icon: <ChevronRight className="h-4 w-4 text-orange-500" />,
    promptModifier: "İçeriği tartışmalı bir görüşle başla. 'Yanılıyorsunuz...', 'Herkesin yanlış bildiği...', 'Aslında tam tersi...' gibi formüller kullan."
  }
];

export default function Home() {
  const [inputText, setInputText] = useState("");
  const [activeTab, setActiveTab] = useState("x-thread");
  const [isLoading, setIsLoading] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<Record<string, AIResponse>>({});
  const [hasGenerated, setHasGenerated] = useState(false);
  const [error, setError] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<ViralTemplate | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedModel, setSelectedModel] = useState("gemini-3.1-pro-preview");

  const availableModels = [
    { value: "gemini-3.1-pro-preview", label: "Gemini 3.1 Pro Preview (En Güçlü)" },
    { value: "gemini-3-flash-preview", label: "Gemini 3 Flash Preview (En Hızlı)" },
    { value: "gemini-3-deep-think", label: "Gemini 3 Deep Think (Gelişmiş Düşünce)" },
    { value: "gemini-2.5-flash-lite", label: "Gemini 2.5 Flash Lite (Hafif ve Tasarruflu)" },
    { value: "gemini-1.5-pro", label: "Gemini 1.5 Pro (Klasik)" },
    { value: "gemini-1.5-flash", label: "Gemini 1.5 Flash (Hızlı)" },
    { value: "gemini-1.0-pro", label: "Gemini 1.0 Pro (Stabil)" }
  ];

  // Platform isimlerini normalize et
  const getPlatformName = (tab: string): string => {
    switch (tab) {
      case "x-thread": return "X (Twitter)";
      case "instagram": return "Instagram";
      case "linkedin": return "LinkedIn";
      case "tiktok": return "TikTok";
      default: return tab;
    }
  };

  // İçerik oluşturma fonksiyonu
  const generateContentForPlatform = async () => {
    if (!inputText.trim()) return;
    
    setIsLoading(true);
    setError("");
    setHasGenerated(false);
    
    try {
      const platforms = ["x-thread", "instagram", "linkedin", "tiktok"];
      const results: Record<string, AIResponse> = {};
      
      // Tüm platformlar için paralel olarak içerik oluştur
      const promises = platforms.map(async (platform) => {
        const platformName = getPlatformName(platform);
        return generateContent(inputText, platformName, selectedTemplate?.promptModifier || "", selectedModel);
      });
      
      const responses = await Promise.all(promises);
      
      platforms.forEach((platform, index) => {
        results[platform] = responses[index];
      });
      
      setGeneratedContent(results);
      setHasGenerated(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bir hata oluştu");
    } finally {
      setIsLoading(false);
    }
  };

  // Sekme değiştiğinde loading göster
  const handleTabChange = (value: string) => {
    if (hasGenerated && inputText.trim()) {
      setIsLoading(true);
      setActiveTab(value);
      // Simüle edilmiş loading
      setTimeout(() => {
        setIsLoading(false);
      }, 500);
    } else {
      setActiveTab(value);
    }
  };

  // Kopyala fonksiyonu
  const copyToClipboard = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  // Platform ikonlarını getir
  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case "x-thread": return <MessageCircle className="h-5 w-5 text-blue-500" />;
      case "instagram": return <Instagram className="h-5 w-5 text-pink-500" />;
      case "linkedin": return <Linkedin className="h-5 w-5 text-blue-600" />;
      case "tiktok": return <Music className="h-5 w-5 text-purple-500" />;
      default: return <Sparkles className="h-5 w-5" />;
    }
  };

  // İçerik kartı bileşeni
  const ContentCard = ({ version }: { version: AIResponse["versions"][0] }) => (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm hover:border-purple-500/30 transition-all">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg font-semibold text-foreground line-clamp-2">{version.title}</CardTitle>
          <div className="flex items-center gap-1 text-xs text-muted-foreground flex-shrink-0 ml-2">
            <TrendingUp className="h-3 w-3" />
            <span>Yüksek</span>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Star className="h-4 w-4 text-yellow-500 flex-shrink-0" />
          <span className="line-clamp-1">{version.engagement.hook}</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg bg-muted/30 p-4">
          <p className="text-sm leading-relaxed line-clamp-4">{version.content}</p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {version.hashtags.map((tag, index) => (
            <span key={index} className="rounded-full bg-primary/10 px-2 py-1 text-xs text-primary whitespace-nowrap">
              #{tag}
            </span>
          ))}
        </div>
        
        <div className="rounded-lg border-l-4 border-purple-500 bg-purple-500/10 p-3">
          <p className="text-sm font-medium text-purple-700 dark:text-purple-300">
            💡 {version.engagement.callToAction}
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1"
            onClick={() => copyToClipboard(`${version.title}\n\n${version.content}\n\n${version.hashtags.map(tag => `#${tag}`).join(" ")}\n\n${version.engagement.callToAction}`)}
          >
            <Copy className="h-4 w-4 mr-2" />
            Kopyala
          </Button>
          <Button variant="outline" size="sm" className="flex-1">
            <Download className="h-4 w-4 mr-2" />
            İndir
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Yan Menü - Viral Şablonlar */}
      <div className={`${isSidebarOpen ? 'w-80' : 'w-12'} border-r border-border bg-card/50 backdrop-blur-sm transition-all duration-300 flex flex-col`}>
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between">
            {isSidebarOpen && (
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-purple-500" />
                <h3 className="font-semibold">Viral Şablonlar</h3>
              </div>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2"
            >
              <ChevronRight className={`h-4 w-4 transition-transform ${isSidebarOpen ? 'rotate-180' : ''}`} />
            </Button>
          </div>
        </div>
        
        {isSidebarOpen && (
          <div className="flex-1 overflow-y-auto p-4">
            <div className="mb-4">
              <h4 className="text-sm font-medium text-muted-foreground mb-3">En Çok İzlenen Kancalar</h4>
              <div className="space-y-2">
                {viralTemplates.map((template) => (
                  <Card 
                    key={template.id}
                    className={`cursor-pointer transition-all hover:border-purple-500/50 ${
                      selectedTemplate?.id === template.id ? 'border-purple-500 bg-purple-500/10' : 'border-border/50'
                    }`}
                    onClick={() => setSelectedTemplate(template)}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-1">{template.icon}</div>
                        <div className="flex-1 min-w-0">
                          <h5 className="font-medium text-sm mb-1">{template.title}</h5>
                          <p className="text-xs text-muted-foreground line-clamp-2">{template.description}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
            
            {selectedTemplate && (
              <div className="mt-4 p-3 rounded-lg bg-purple-500/10 border border-purple-500/30">
                <div className="flex items-center gap-2 mb-2">
                  {selectedTemplate.icon}
                  <span className="font-medium text-sm">{selectedTemplate.category}</span>
                </div>
                <p className="text-xs text-muted-foreground">{selectedTemplate.description}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2 w-full"
                  onClick={() => setSelectedTemplate(null)}
                >
                  Şablonu Temizle
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Ana İçerik */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="border-b border-border bg-card/50 backdrop-blur-sm">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-pink-500">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <h1 className="text-xl font-bold">HookMaster</h1>
              {selectedTemplate && (
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30">
                  {selectedTemplate.icon}
                  <span className="text-sm font-medium">{selectedTemplate.category}</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Share2 className="h-4 w-4 mr-2" />
                Paylaş
              </Button>
              <Button size="sm">
                <Download className="h-4 w-4 mr-2" />
                İndir
              </Button>
            </div>
          </div>
        </header>

        {/* Main Dashboard */}
        <main className="flex-1 flex">
          {/* Sol Panel - Input Alanı */}
          <div className="w-1/2 border-r border-border p-6">
            <div className="mb-6">
              <h2 className="mb-2 text-2xl font-bold">İçeriğinizi Yapıştırın</h2>
              <p className="text-muted-foreground">
                Ana içeriğinizi buraya yapıştırın, AI onu tüm platformlara uygun hale getirelim.
                {selectedTemplate && (
                  <span className="text-purple-500 font-medium"> {selectedTemplate.category} şablonu aktif.</span>
                )}
              </p>
            </div>

            {/* Model Seçme Kutusu */}
            <div className="mb-4">
              <label className="text-sm font-medium text-foreground mb-2 block">AI Modeli</label>
              <Select value={selectedModel} onValueChange={setSelectedModel}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Model seçin" />
                </SelectTrigger>
                <SelectContent>
                  {availableModels.map((model) => (
                    <SelectItem key={model.value} value={model.value}>
                      {model.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex h-[calc(100%-200px)] flex-col gap-4">
              <Textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Blog yazınız, makale veya herhangi bir metin içeriğini buraya yapıştırın...

Örnek: 'Yapay zeka günümüzde içerik üretiminde devrim yaratıyor. Content creatorlar için AI araçları, zaman tasarrufu sağlarken aynı zamanda yaratıcılığı da artırıyor. Doğru prompt'larla metinlerinizi sosyal medya için optimize edebilirsiniz...'"
                className="h-full resize-none border-2 border-dashed border-border bg-muted/30 p-6 text-base leading-relaxed focus:border-purple-500/50 focus:bg-muted/50"
              />
              
              {error && (
                <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-3">
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}
              
              <div className="flex gap-3">
                <Button 
                  onClick={generateContentForPlatform}
                  disabled={!inputText.trim() || isLoading}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      AI Oluşturuyor...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      AI ile İçerikleri Oluştur
                    </>
                  )}
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => {
                    setInputText("");
                    setHasGenerated(false);
                    setGeneratedContent({});
                    setError("");
                  }}
                >
                  Temizle
                </Button>
              </div>
            </div>
          </div>

          {/* Sağ Panel - Sonuçlar */}
          <div className="w-1/2 p-6">
            <div className="mb-6">
              <h2 className="mb-2 text-2xl font-bold">AI Tarafından Oluşturulan İçerikler</h2>
              <p className="text-muted-foreground">
                Platformlara özel optimize edilmiş viral içerikler
              </p>
            </div>

            <Tabs value={activeTab} onValueChange={handleTabChange} className="h-[calc(100%-120px)]">
              <TabsList className="grid w-full grid-cols-4 bg-muted/50">
                <TabsTrigger value="x-thread" className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" />
                  X Thread
                </TabsTrigger>
                <TabsTrigger value="instagram" className="flex items-center gap-2">
                  <Instagram className="h-4 w-4" />
                  Instagram
                </TabsTrigger>
                <TabsTrigger value="linkedin" className="flex items-center gap-2">
                  <Linkedin className="h-4 w-4" />
                  LinkedIn
                </TabsTrigger>
                <TabsTrigger value="tiktok" className="flex items-center gap-2">
                  <Music className="h-4 w-4" />
                  TikTok
                </TabsTrigger>
              </TabsList>

              {["x-thread", "instagram", "linkedin", "tiktok"].map((platform) => (
                <TabsContent key={platform} value={platform} className="mt-6 h-[calc(100%-60px)]">
                  <Card className="h-full border-border/50 bg-card/50 backdrop-blur-sm">
                    <CardHeader className="border-b border-border/50">
                      <CardTitle className="flex items-center gap-2">
                        {getPlatformIcon(platform)}
                        {getPlatformName(platform)} Formatı
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                      {isLoading ? (
                        <div className="flex h-64 items-center justify-center">
                          <div className="text-center">
                            <Loader2 className="mx-auto h-8 w-8 animate-spin text-purple-500 mb-3" />
                            <p className="text-muted-foreground">AI içerik oluşturuyor...</p>
                          </div>
                        </div>
                      ) : hasGenerated && generatedContent[platform]?.versions?.length > 0 ? (
                        <div className="space-y-4 max-h-[calc(100vh-350px)] overflow-y-auto pr-2">
                          {generatedContent[platform].versions.map((version) => (
                            <ContentCard key={version.id} version={version} />
                          ))}
                        </div>
                      ) : (
                        <div className="flex h-64 items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30">
                          <div className="text-center">
                            {getPlatformIcon(platform)}
                            <p className="text-muted-foreground mt-3">
                              Henüz içerik oluşturulmadı
                            </p>
                            <p className="text-sm text-muted-foreground/70">
                              Sol tarafta metin girip &quot;AI ile İçerikleri Oluştur&quot; butonuna tıklayın
                            </p>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              ))}
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}
