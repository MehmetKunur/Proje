import { useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, AlertCircle, BookOpen, Wrench, Shield, Bookmark, Zap, ExternalLink } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { useState } from "react";
import { toast } from "sonner";

export default function DeviceDetail() {
  const { deviceId } = useParams();
  const [isSaved, setIsSaved] = useState(false);

  const { data: device, isLoading, error } = trpc.device.getDetails.useQuery(
    { deviceId: parseInt(deviceId || "0") },
    { enabled: !!deviceId }
  );

  const saveDeviceMutation = trpc.device.saveDevice.useMutation({
    onSuccess: () => {
      setIsSaved(true);
      toast.success("Cihaz kaydedildi!");
    },
    onError: () => {
      toast.error("Kaydetme sırasında hata oluştu");
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !device) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  BioDevice AI
                </h1>
              </div>
            </Link>
          </div>
        </nav>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6 flex items-center gap-4">
              <AlertCircle className="w-8 h-8 text-red-600 flex-shrink-0" />
              <div>
                <p className="font-semibold text-red-900">Cihaz bulunamadı</p>
                <p className="text-red-700 text-sm">Lütfen geçerli bir cihaz seçin.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                BioDevice AI
              </h1>
            </div>
          </Link>
          <Link href="/analyze">
            <Button variant="outline">Yeni Analiz</Button>
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">{device.name}</h1>
              <p className="text-gray-600">Model: {device.modelNumber}</p>
            </div>
            <Button
              variant={isSaved ? "secondary" : "outline"}
              onClick={() => saveDeviceMutation.mutate({ deviceId: device.id })}
              disabled={isSaved || saveDeviceMutation.isPending}
            >
              <Bookmark className="w-5 h-5 mr-2" />
              {isSaved ? "Kaydedildi" : "Kaydet"}
            </Button>
          </div>
        </div>

        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Kategori</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-blue-600">{device.category}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Üretici</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-semibold">{device.manufacturer}</p>
              {device.manufacturerCountry && (
                <p className="text-sm text-gray-600">{device.manufacturerCountry}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Resmi Web Sitesi</CardTitle>
            </CardHeader>
            <CardContent>
              {device.manufacturerWebsite ? (
                <a href={device.manufacturerWebsite} target="_blank" rel="noopener noreferrer">
                  <Button variant="link" className="p-0 h-auto">
                    Ziyaret Et
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </Button>
                </a>
              ) : (
                <p className="text-gray-500">Bilgi yok</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Description */}
        {device.description && (
          <Card className="mb-8 border-primary/20 bg-gradient-to-br from-primary/5 via-background to-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary">
                <div className="w-6 h-6 bg-primary/20 rounded-lg flex items-center justify-center">
                  <Zap className="w-4 h-4 text-primary" />
                </div>
                Açıklama
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-card/50 border border-primary/10 rounded-lg p-6">
                <p className="text-foreground leading-relaxed whitespace-pre-wrap">{device.description}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Technical Specifications */}
        {device.technicalSpecs && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Teknik Özellikler
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {typeof device.technicalSpecs === "object" &&
                  Object.entries(device.technicalSpecs).map(([key, value]) => (
                    <div key={key} className="flex justify-between border-b pb-2">
                      <span className="font-semibold text-gray-700">{key}</span>
                      <span className="text-gray-600">{String(value)}</span>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Usage Areas */}
        {device.usageAreas && device.usageAreas.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Kullanım Alanları
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {device.usageAreas.map((area: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="text-blue-600 font-bold">•</span>
                    <span className="text-gray-700">{area}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* User Profiles */}
        {device.userProfiles && device.userProfiles.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Kullanıcı Profilleri</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {device.userProfiles.map((profile: string, idx: number) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                  >
                    {profile}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Maintenance */}
        {device.maintenanceIntervals && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wrench className="w-5 h-5" />
                Bakım ve Kalibrasyon
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {typeof device.maintenanceIntervals === "object" &&
                  Object.entries(device.maintenanceIntervals).map(([key, value]) => (
                    <div key={key} className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                      <p className="font-semibold text-amber-900">{key}</p>
                      <p className="text-amber-800">{String(value)}</p>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Safety Warnings */}
        {device.safetyWarnings && device.safetyWarnings.length > 0 && (
          <Card className="mb-8 border-red-200 bg-red-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-900">
                <Shield className="w-5 h-5" />
                Kritik Güvenlik Uyarıları
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {device.safetyWarnings.map((warning: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-3 text-red-800">
                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <span>{warning}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Troubleshooting */}
        {device.commonIssues && device.commonIssues.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wrench className="w-5 h-5" />
                Sık Karşılaşılan Sorunlar
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {device.commonIssues.map((issue: any, idx: number) => (
                  <div key={idx} className="p-4 border border-gray-200 rounded-lg">
                    <p className="font-semibold text-gray-900 mb-2">{issue.problem || issue}</p>
                    {issue.solution && (
                      <p className="text-gray-700">{issue.solution}</p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Documentation Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {device.userManualUrl && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Kullanım Kılavuzu
                </CardTitle>
              </CardHeader>
              <CardContent>
                <a href={device.userManualUrl} target="_blank" rel="noopener noreferrer">
                  <Button className="w-full">
                    Kılavuzu İndir
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </Button>
                </a>
              </CardContent>
            </Card>
          )}

          {device.trainingResourcesUrl && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Eğitim Materyalleri
                </CardTitle>
              </CardHeader>
              <CardContent>
                <a href={device.trainingResourcesUrl} target="_blank" rel="noopener noreferrer">
                  <Button className="w-full">
                    Materyalleri Görüntüle
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </Button>
                </a>
              </CardContent>
            </Card>
          )}
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link href="/analyze">
            <Button size="lg" className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
              Başka Bir Cihaz Analiz Et
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
