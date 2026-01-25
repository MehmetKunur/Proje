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
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !device) {
    return (
      <div className="min-h-screen bg-background">
        <nav className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer">
                <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-2xl font-bold text-primary">
                  BioDevice AI
                </h1>
              </div>
            </Link>
          </div>
        </nav>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Card className="border-destructive/20 bg-destructive/5">
            <CardContent className="pt-6 flex items-center gap-4">
              <AlertCircle className="w-8 h-8 text-destructive flex-shrink-0" />
              <div>
                <p className="font-semibold text-destructive">Cihaz bulunamadı</p>
                <p className="text-destructive/80 text-sm">Lütfen geçerli bir cihaz seçin.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-primary">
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
              <h1 className="text-4xl font-bold text-foreground mb-2">{device.name}</h1>
              <p className="text-muted-foreground">Model: {device.modelNumber}</p>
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
              <p className="text-2xl font-bold text-primary">{device.category}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Üretici</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-semibold">{device.manufacturer}</p>
              {device.manufacturerCountry && (
                <p className="text-sm text-muted-foreground">{device.manufacturerCountry}</p>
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
                <p className="text-muted-foreground">Bilgi yok</p>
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
                <Zap className="w-5 h-5 text-primary" />
                Teknik Özellikler
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {typeof device.technicalSpecs === "object" &&
                  Object.entries(device.technicalSpecs).map(([key, value]) => (
                    <div key={key} className="flex justify-between border-b border-border pb-2">
                      <span className="font-semibold text-foreground">{key}</span>
                      <span className="text-muted-foreground">{String(value)}</span>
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
                <BookOpen className="w-5 h-5 text-primary" />
                Kullanım Alanları
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {device.usageAreas.map((area: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="text-primary font-bold">•</span>
                    <span className="text-foreground">{area}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Users */}
        {device.userProfiles && device.userProfiles.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                Kullanıcılar
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {device.userProfiles.map((user: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="text-primary font-bold">•</span>
                    <span className="text-foreground">{user}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Maintenance */}
        {device.maintenanceIntervals && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-primary" />
                Bakım Bilgileri
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                {typeof device.maintenanceIntervals === 'object' 
                  ? JSON.stringify(device.maintenanceIntervals, null, 2) 
                  : device.maintenanceIntervals}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Safety */}
        {device.safetyWarnings && (
          <Card className="mb-8 border-destructive/20 bg-destructive/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertCircle className="w-5 h-5" />
                Güvenlik Uyarıları
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                {typeof device.safetyWarnings === 'object' 
                  ? JSON.stringify(device.safetyWarnings, null, 2) 
                  : device.safetyWarnings}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
