import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Loader2, AlertCircle, CheckCircle2, Zap } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { toast } from "sonner";

export default function Analyze() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>("");

  const analyzeMutation = trpc.device.analyze.useMutation({
    onSuccess: (result) => {
      toast.success("Analiz tamamlandı!");
      // Navigate to results page
      window.location.href = `/device-result/${result?.matchedDeviceId || 0}`;
    },
    onError: (error) => {
      toast.error(error.message || "Analiz sırasında hata oluştu");
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("Lütfen bir fotoğraf seçin");
      return;
    }

    // In production, upload to S3 first, then get the URL
    // For now, we'll use a placeholder approach
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      setUploadedImageUrl(base64);

      // Call analyze mutation
      analyzeMutation.mutate({
        imageUrl: base64,
        imageFileName: selectedFile.name,
      });
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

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
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Cihaz Analiz Et</h2>
          <p className="text-gray-600">Biyomedikal cihazının fotoğrafını yükleyin ve AI tarafından analiz edilmesini sağlayın.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upload Area */}
          <div className="lg:col-span-2">
            <Card className="border-2 border-dashed border-gray-300 hover:border-blue-400 transition-colors">
              <CardContent className="p-8">
                <div
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  className="text-center cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {preview ? (
                    <div className="space-y-4">
                      <img src={preview} alt="Preview" className="max-h-64 mx-auto rounded-lg" />
                      <Button
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFile(null);
                          setPreview("");
                        }}
                      >
                        Değiştir
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex justify-center">
                        <Upload className="w-16 h-16 text-gray-400" />
                      </div>
                      <div>
                        <p className="text-lg font-semibold text-gray-900">Fotoğrafı sürükleyin veya tıklayın</p>
                        <p className="text-sm text-gray-600 mt-2">PNG, JPG, GIF (max 10MB)</p>
                      </div>
                    </div>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </CardContent>
            </Card>

            {/* Upload Button */}
            {selectedFile && (
              <div className="mt-6">
                <Button
                  onClick={handleUpload}
                  disabled={analyzeMutation.isPending}
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  size="lg"
                >
                  {analyzeMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Analiz Ediliyor...
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5 mr-2" />
                      Analiz Et
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>

          {/* Info Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  İpuçları
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-gray-600">
                <p>• Cihazın net ve açık fotoğrafını çekin</p>
                <p>• Cihazın model numarası görünür olsun</p>
                <p>• İyi aydınlatma koşullarında fotoğraf çekin</p>
                <p>• Cihazın tamamı fotoğrafta görünmelidir</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-blue-600" />
                  Desteklenen Cihazlar
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-gray-600">
                <p>• Hasta Monitörleri</p>
                <p>• EKG Cihazları</p>
                <p>• Oksijen Ölçüm Cihazları</p>
                <p>• Tansiyon Aletleri</p>
                <p>• Laboratuvar Cihazları</p>
                <p>• Ve daha fazlası...</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
