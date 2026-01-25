# Biyomedikal Cihaz Tanıma Sistemi - TODO

## Veritabanı ve Backend
- [x] Veritabanı şeması tasarımı (cihazlar, analiz geçmişi, kullanıcı verileri)
- [x] Biyomedikal cihazlar bilgi tabanı oluşturma (5 örnek cihaz eklendi)
- [x] Görüntü analizi ve AI entegrasyonu (cihaz tanıma) - deviceAnalysis.ts
- [x] tRPC prosedürleri yazma (cihaz analizi, bilgi alma, geçmiş)
- [x] Dosya depolama (S3) entegrasyonu - storagePut kullanılıyor
- [x] Vitest testleri yazma (13 test, tümü geçti)

## Frontend - Arayüz Tasarımı
- [x] Tasarım sistemi ve renk paletini belirleme (Blue-Indigo gradient)
- [x] Ana sayfa (landing page) tasarımı - Home.tsx
- [x] Fotoğraf yükleme bileşeni - Analyze.tsx
- [x] Cihaz analiz sonuçları gösterimi - DeviceDetail.tsx
- [x] Detaylı cihaz bilgisi sayfası
- [x] Sorun giderme (troubleshooting) bölümü - commonIssues
- [x] Bakım ve kalibrasyon bilgisi - maintenanceIntervals
- [x] Güvenlik uyarıları - safetyWarnings
- [x] Kullanım kılavuzları ve bağlantılar - userManualUrl
- [ ] Kullanıcı profili ve geçmiş sayfası (Dashboard)

## Özellikler
- [x] Fotoğraf yükleme ve görüntü analizi
- [x] Cihaz otomatik tanıma (LLM vision)
- [x] Detaylı teknik özellikler gösterimi
- [x] Kullanım alanları ve kullanıcı profilleri
- [x] Üretici bilgisi
- [x] Sık karşılaşılan sorunlar ve çözümleri
- [x] Bakım ve kalibrasyon aralıkları
- [x] Kritik güvenlik önlemleri
- [x] Resmi kılavuzlara bağlantılar
- [x] Yüklenen fotoğrafların güvenli depolanması

## Responsive Tasarım
- [x] Mobil cihazlar için optimize etme (Tailwind responsive)
- [x] Tablet uyumluluğu
- [x] Masaüstü deneyimi

## Sohbet Arayüzü ve Metin Sorgulaması (Yeni)
- [x] Konuşma geçmişi tablosu oluşturma
- [x] Sohbet prosedürü yazma (metin + opsiyonel görüntü)
- [x] Chat.tsx sayfası geliştirme
- [x] Mesaj gösterimi ve geçmişi
- [x] Görüntü yükleme ile sohbet
- [x] Streamdown ile markdown desteği

## Bug Fixes ve İyileştirmeler
- [x] Ana sayfada "Sohbet Başlat" butonu görünüyor
- [x] "Başla" butonu düzgün çalışıyor
- [x] Chat sayfası ayrı sayfada
- [x] 102 tıbbi cihaz veritabanına eklendi

## Görsel Tanımlama İyileştirmesi
- [x] Veritabanına visualDescription alanı ekleme
- [x] MRI cihazına görsel özellikleri ekleme
- [x] AI prompt'unu görsel tanımlamaya optimize etme
- [x] Image URL desteği ile LLM vision kullanımı

## Profesyonel Koyu Tema Tasarım
- [x] Global CSS ve tema ayarları (ChatGPT/Gemini stili)
- [x] Ana sayfa yeniden tasarlanması
- [x] Sohbet arayüzü (ChatGPT stili)
- [x] Cihaz analiz sayfası profesyonelleştirme
- [x] Navigasyon ve layout iyileştirmesi

## Bug Fixes
- [x] Sohbet sayfası görüntü URL hatası düzeltme
- [x] Chat prosedürü görüntü işleme düzeltme
- [x] Analiz sayfası mutation state hatası düzeltme
- [x] LLM response choices[0] hatası düzeltme (base64 data URL'i S3'e upload)

## Optimizasyon ve Dağıtım
- [x] Performans optimizasyonu (Vite + React 19)
- [x] 102 tıbbi cihaz veritabanı (Monitoring, Imaging, Diagnostic, Therapeutic, Laboratory, Surgical)
- [x] Sohbet arayüzü (metin + görüntü)
- [x] Son testler ve hata düzeltme
