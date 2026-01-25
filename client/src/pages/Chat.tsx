import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Send, Upload, X, Loader2, Zap, Image as ImageIcon, ArrowLeft } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

interface Message {
  id: string;
  type: "user" | "ai";
  content: string;
  imageUrl?: string;
  timestamp: Date;
  deviceContext?: string;
  topicContext?: string;
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const sendMessageMutation = trpc.chat.sendMessage.useMutation({
    onSuccess: (result) => {
      const aiMessage: Message = {
        id: Date.now().toString(),
        type: "ai",
        content: result.response || "",
        timestamp: new Date(),
        deviceContext: result.deviceContext,
        topicContext: result.topicContext,
      };
      setMessages((prev) => [...prev, aiMessage]);
      setIsLoading(false);
      setInputValue("");
      setSelectedImage(null);
      setImagePreview("");
    },
    onError: (error) => {
      toast.error(error.message || "Mesaj gönderme başarısız oldu");
      setIsLoading(false);
    },
  });

  const { data: chatHistory } = trpc.chat.getHistory.useQuery(
    { limit: 50 },
    { enabled: messages.length === 0 }
  );

  useEffect(() => {
    if (chatHistory && messages.length === 0) {
      const historyMessages: Message[] = chatHistory
        .reverse()
        .map((msg) => [
          {
            id: `user-${msg.id}`,
            type: "user" as const,
            content: msg.userMessage,
            imageUrl: msg.imageUrl || undefined,
            timestamp: new Date(msg.createdAt),
          },
          {
            id: `ai-${msg.id}`,
            type: "ai" as const,
            content: msg.aiResponse,
            timestamp: new Date(msg.createdAt),
            deviceContext: msg.deviceContext || undefined,
            topicContext: msg.topicContext || undefined,
          },
        ])
        .flat();
      setMessages(historyMessages);
    }
  }, [chatHistory]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() && !selectedImage) {
      toast.error("Lütfen bir mesaj yazın veya görüntü seçin");
      return;
    }

    setIsLoading(true);

    // Add user message to chat
    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: inputValue,
      imageUrl: imagePreview || undefined,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);

    // Send to AI
    sendMessageMutation.mutate({
      message: inputValue,
      imageUrl: imagePreview || undefined,
      imageKey: selectedImage?.name,
    });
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
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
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

      {/* Chat Container */}
      <div className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto mb-6 space-y-4">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Sohbete Başlayın</h2>
                <p className="text-muted-foreground mb-4 max-w-sm">
                  Biyomedikal cihazları hakkında sorularınızı sorun. Fotoğraf yükleyerek de cihazları tanıtabilirsiniz.
                </p>
                <div className="text-sm text-muted-foreground space-y-2">
                  <p>✓ Metin ile sorular sorun</p>
                  <p>✓ Fotoğraf yükleyerek cihazları tanıyın</p>
                  <p>✓ Teknik bilgi ve güvenlik uyarıları alın</p>
                </div>
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.type === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-2xl ${
                    message.type === "user"
                      ? "bg-primary text-white rounded-lg rounded-br-none"
                      : "bg-card text-foreground border border-border rounded-lg rounded-bl-none"
                  } p-4`}
                >
                  {message.imageUrl && (
                    <img
                      src={message.imageUrl}
                      alt="Uploaded"
                      className="max-h-48 rounded-lg mb-2"
                    />
                  )}
                  <div>
                    {message.type === "ai" ? (
                      <Streamdown>{message.content}</Streamdown>
                    ) : (
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    )}
                  </div>
                  {message.deviceContext && (
                    <div className="text-xs mt-2 opacity-75">
                      Cihaz: {message.deviceContext}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Image Preview */}
        {imagePreview && (
          <div className="mb-4 relative inline-block">
            <img
              src={imagePreview}
              alt="Preview"
              className="max-h-32 rounded-lg border-2 border-primary"
            />
            <button
              onClick={() => {
                setSelectedImage(null);
                setImagePreview("");
              }}
              className="absolute -top-2 -right-2 bg-destructive text-white rounded-full p-1 hover:bg-destructive/90"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Input Area */}
        <Card className="border-border bg-card">
          <CardContent className="p-4">
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              className="space-y-4"
            >
              <div className="flex gap-2">
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Biyomedikal cihazları hakkında soru sorun..."
                  disabled={isLoading}
                  className="flex-1 bg-input border-border"
                />
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  variant="outline"
                  size="icon"
                  disabled={isLoading}
                  title="Görüntü yükle"
                >
                  <ImageIcon className="w-5 h-5" />
                </Button>
                <Button
                  onClick={handleSendMessage}
                  disabled={isLoading || (!inputValue.trim() && !selectedImage)}
                  className="bg-primary hover:bg-primary/90"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Shift + Enter ile yeni satır, Enter ile gönder
              </p>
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
      </div>
    </div>
  );
}
