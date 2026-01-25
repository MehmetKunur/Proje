import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Loader2, AlertCircle, CheckCircle2, Zap, ArrowLeft, Image as ImageIcon } from "lucide-react";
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

    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      setUploadedImageUrl(base64);
      analyzeMutation.mutate({
        imageFileName: selectedFile.name,
        imageUrl: base64,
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
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity">
              <Button variant="ghost" size="icon" className="h-10 w-10">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-lg font-bold text-primary">BioDevice AI</h1>
              </div>
            </div>
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Cihaz Analiz Et</h2>
          <p className="text-muted-foreground text-lg">
            Biyomedikal cihazının fotoğrafını yükleyin ve AI tarafından analiz edilmesini sağlayın.
          </p>
        </div>

        {/* Upload Area */}
        <Card className="border-border bg-card mb-8">
          <CardContent className="p-8">
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-border rounded-lg p-12 text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors"
            >
              <div className="flex flex-col items-center">
                {preview ? (
                  <>
                    <img
                      src={preview}
                      alt="Preview"
                      className="max-h-64 rounded-lg mb-4"
                    />
                    <p className="text-sm text-muted-foreground mb-4">
                      {selectedFile?.name}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                      <ImageIcon className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Fotoğraf Yükleyin</h3>
                    <p className="text-muted-foreground mb-4">
                      Veya sürükleyip bırakın
                    </p>
                  </>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center flex-wrap">
          <Button
            variant="outline"
            onClick={() => {
              setSelectedFile(null);
              setPreview("");
              setUploadedImageUrl("");
            }}
            disabled={analyzeMutation.status === 'pending'}
          >
            Temizle
          </Button>
          <Button
            onClick={handleUpload}
            disabled={!selectedFile || analyzeMutation.status === 'pending'}
            className="bg-primary hover:bg-primary/90"
          >
            {analyzeMutation.status === 'pending' ? (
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

        {/* Info Section */}
        <Card className="border-border bg-card/50 mt-12">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-primary" />
              İpuçları
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-muted-foreground">
              ✓ Cihazın tüm görünüşünü içeren net bir fotoğraf yükleyin
            </p>
            <p className="text-muted-foreground">
              ✓ İyi aydınlatma koşullarında çekilmiş fotoğraflar daha iyi sonuç verir
            </p>
            <p className="text-muted-foreground">
              ✓ Cihazın model numarası görülüyorsa analiz daha doğru olur
            </p>
            <p className="text-muted-foreground">
              ✓ Eğer sistem tanıyamazsa, sohbet sayfasında metin ile sorabilirsiniz
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
