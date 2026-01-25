import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Search, History, Bookmark, Shield, Wrench, BookOpen, Zap, MessageCircle } from "lucide-react";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              BioDevice AI
            </h1>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-gray-600">Hoş geldiniz, {user?.name}</span>
                <Link href="/chat">
                  <Button variant="outline" size="sm">Sohbet</Button>
                </Link>
                <Link href="/analyze">
                  <Button variant="outline" size="sm">Analiz</Button>
                </Link>
              </>
            ) : (
              <a href={getLoginUrl()}>
                <Button size="sm">Giriş Yap</Button>
              </a>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6">
            Biyomedikal Cihazları Tanı ve Öğren
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Yapay zeka destekli görüntü analizi ve sohbet ile biyomedikal cihazları anında tanıyın. Detaylı teknik özellikler, kullanım alanları ve güvenlik bilgilerine erişin.
          </p>
          {isAuthenticated ? (
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href="/chat">
                <Button size="lg" variant="outline">
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Sohbet Başlat
                </Button>
              </Link>
              <Link href="/analyze">
                <Button size="lg" className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                  <Upload className="w-5 h-5 mr-2" />
                  Cihaz Analiz Et
                </Button>
              </Link>
            </div>
          ) : (
            <a href={getLoginUrl()}>
              <Button size="lg" className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                <Upload className="w-5 h-5 mr-2" />
                Başla
              </Button>
            </a>
          )}
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h3 className="text-3xl font-bold text-center mb-12 text-gray-900">Özellikler</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <MessageCircle className="w-6 h-6 text-blue-600" />
              </div>
              <CardTitle className="text-lg">Sohbet Asistanı</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Metin ile sorular sorun, AI ile interaktif konuşma yapın.</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                <Upload className="w-6 h-6 text-indigo-600" />
              </div>
              <CardTitle className="text-lg">Görüntü Analizi</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Cihaz fotoğrafını yükleyin, AI otomatik olarak tanısın.</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center mb-4">
                <Wrench className="w-6 h-6 text-amber-600" />
              </div>
              <CardTitle className="text-lg">Sorun Giderme</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Sık karşılaşılan sorunlar ve çözüm yolları.</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-red-600" />
              </div>
              <CardTitle className="text-lg">Güvenlik</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Kritik güvenlik önlemleri ve uyarıları.</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl text-white text-center">
        <h3 className="text-3xl font-bold mb-4">Hemen Başlayın</h3>
        <p className="text-lg mb-8 opacity-90">Biyomedikal cihazları tanıyın ve kapsamlı bilgi edinin.</p>
        {isAuthenticated ? (
          <Link href="/chat">
            <Button size="lg" variant="secondary">
              <MessageCircle className="w-5 h-5 mr-2" />
              Sohbet Başlat
            </Button>
          </Link>
        ) : (
          <a href={getLoginUrl()}>
            <Button size="lg" variant="secondary">
              Giriş Yap
            </Button>
          </a>
        )}
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-center">&copy; 2026 BioDevice AI. Tüm hakları saklıdır.</p>
        </div>
      </footer>
    </div>
  );
}
