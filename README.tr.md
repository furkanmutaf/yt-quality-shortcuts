# YT Kalite Kısayolları

YouTube video kalitesini tek tuşla sabitle. **Alt + 1** 1080p, **Alt + 0** Otomatik. Hesap yok, takip yok, ağ isteği yok.

[English](README.md)

> YouTube veya Google ile bağlantılı, onaylı ya da sponsorlu değildir. "YouTube", Google LLC'nin ticari markasıdır.

![Klavye kısayollarıyla 480p, 720p, 1080p ve 1440p arasında geçiş](docs/demo.gif)

*Kısayollarla kalite değiştirme. Soldaki panel YouTube'un "Ayrıntılı istatistikler" paneli; çözünürlük satırı değişimi gösteriyor.*
## Kısayollar

Varsayılan değiştirici tuş **Alt**'tır (ayarlardan değiştirilebilir).

| Tuşlar | Kalite |
| --- | --- |
| Alt + 1 | 1080p |
| Alt + 2 | 720p |
| Alt + 3 | 480p |
| Alt + 4 | 1440p |
| Alt + 5 | 2160p (4K) |
| Alt + 0 | Otomatik |

Araç çubuğundaki açılır pencereden de kalite seçebilirsiniz. Bir metin alanına yazarken kısayollar çalışmaz. Seçilen kalite videoda yoksa en yakın düşük kalite kullanılır ve ekran mesajı hangisini kullandığını söyler.

## Kurulum

1. [Releases](../../releases) sayfasından `yt-quality-shortcuts-vX.Y.Z.zip` dosyasını indirip açın.
2. `chrome://extensions` (veya `edge://extensions`) sayfasını açıp **Geliştirici modu**nu etkinleştirin.
3. **Paketlenmemiş öğe yükle**'ye tıklayıp açtığınız klasörü seçin.

Chrome ve Edge, mağaza dışından `.crx` kurulumunu engeller; bu yüzden zip + *Paketlenmemiş öğe yükle* yöntemi desteklenen yoldur. Chrome / Edge 111 veya üzeri gerekir.

## Ayarlar

- **Değiştirici tuşlar:** Alt, Alt + Shift veya Ctrl + Shift. Çakışma olursa değiştirin (Linux Chrome'da Alt + 1-8 sekme değiştirir).
- **H.264'ü tercih et:** VP9/AV1'i engeller. Eski ekran kartlarına yardımcı olabilir ama 1440p/4K'yı çoğunlukla kullanılamaz yapar. Varsayılan kapalı.
- **Görsel efektleri azalt:** Ambient Mode ve oynatıcı gradyanlarını gizler. Varsayılan kapalı.
- **Oynatıcıya odaklan (deneysel):** Video sayfalarında ok tuşlarıyla ses/sarma hemen çalışır. Varsayılan kapalı.

## Sınırlamalar

- Yalnızca `https://www.youtube.com/watch` sayfalarında çalışır. Shorts, gömülü videolar, `m.youtube.com` ve YouTube Music kapsam dışıdır.
- YouTube bunun için resmi bir API sunmaz. Oynatıcının iç yöntemleri çalışmazsa oynatıcının kendi kalite menüsüne tıklayan yedek yöntem devreye girer. Bir YouTube güncellemesi ikisini de bozabilir; lütfen hata ayıklama günlüğüyle issue açın.

## Gizlilik

Hiçbir veri toplanmaz veya gönderilmez. Bkz. [PRIVACY.md](PRIVACY.md).

## Lisans

[MIT](LICENSE)
