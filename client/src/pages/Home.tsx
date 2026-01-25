import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, MessageCircle, Zap, Settings } from "lucide-react";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-primary">
              BioDevice AI
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              <Settings className="w-5 h-5" />
            </button>
            {isAuthenticated ? (
              <>
                <span className="text-sm text-muted-foreground hidden sm:inline">
                  {user?.name}
                </span>
                <Link href="/chat">
                  <Button variant="outline" size="sm">Sohbet</Button>
                </Link>
                <Link href="/analyze">
                  <Button size="sm" className="bg-primary hover:bg-primary/90">Analiz</Button>
                </Link>
              </>
            ) : (
              <a href={getLoginUrl()}>
                <Button size="sm" className="bg-primary hover:bg-primary/90">Giriş Yap</Button>
              </a>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 w-full">
        <div className="text-center mb-12">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
            Biyomedikal Cihazları Tanı ve Öğren
          </h2>
          <p className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Yapay zeka destekli görüntü analizi ve sohbet ile biyomedikal cihazları anında tanıyın. Detaylı teknik özellikler, kullanım alanları ve güvenlik bilgilerine erişin.
          </p>
          {isAuthenticated ? (
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href="/chat">
                <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary/10">
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Sohbet Başlat
                </Button>
              </Link>
              <Link href="/analyze">
                <Button size="lg" className="bg-primary hover:bg-primary/90">
                  <Upload className="w-5 h-5 mr-2" />
                  Cihaz Analiz Et
                </Button>
              </Link>
            </div>
          ) : (
            <a href={getLoginUrl()}>
              <Button size="lg" className="bg-primary hover:bg-primary/90">
                <Upload className="w-5 h-5 mr-2" />
                Başla
              </Button>
            </a>
          )}
        </div>
      </section>

      {/* Features Grid */}
      <section className="bg-card/50 border-t border-border py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl font-bold text-center mb-12">Özellikler</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            <Card className="border-border bg-card hover:bg-card/80 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <MessageCircle className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-lg">Sohbet Asistanı</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Metin ile sorular sorun, AI ile interaktif konuşma yapın. Cihazlar hakkında her şeyi öğrenin.</p>
              </CardContent>
            </Card>

            <Card className="border-border bg-card hover:bg-card/80 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Upload className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-lg">Görüntü Analizi</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Cihaz fotoğrafını yükleyin, AI otomatik olarak tanısın ve detaylı bilgi sunun.</p>
              </CardContent>
            </Card>

            <Card className="border-border bg-card hover:bg-card/80 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-lg">Detaylı Bilgi</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Teknik özellikler, kullanım alanları, bakım bilgileri ve güvenlik uyarıları.</p>
              </CardContent>
            </Card>

            <Card className="border-border bg-card hover:bg-card/80 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Settings className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-lg">Sorun Giderme</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Sık karşılaşılan sorunlar, çözüm yolları ve bakım rehberleri.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-primary to-emerald-600 py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h3 className="text-3xl font-bold mb-4">Hemen Başlayın</h3>
          <p className="text-lg mb-8 opacity-90">Biyomedikal cihazları tanıyın ve kapsamlı bilgi edinin.</p>
          {isAuthenticated ? (
            <Link href="/chat">
              <Button size="lg" variant="secondary" className="bg-white hover:bg-gray-100 text-primary font-semibold">
                <MessageCircle className="w-5 h-5 mr-2" />
                Sohbet Başlat
              </Button>
            </Link>
          ) : (
            <a href={getLoginUrl()}>
              <Button size="lg" variant="secondary" className="bg-white hover:bg-gray-100 text-primary font-semibold">
                Giriş Yap
              </Button>
            </a>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-muted-foreground">&copy; 2026 BioDevice AI. Tüm hakları saklıdır.</p>
        </div>
      </footer>
    </div>
  );
}
