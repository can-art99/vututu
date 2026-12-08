# Helikopter / Hava Devriyesi V1 (TEST DALINA OZEL)

Bu dalda `index.html` uzerinden yeni, ucretsiz **Helikopter** arac/modu eklenmistir.

**Bu dal GitHub Pages'in ana dalina merge edilmemistir.** Oyunun canli surumu degismez.

## Oynanis
- Garaj > Ozel > Helikopter > Oyna.
- Baslangicta catidaki pistte beklenir; KALK'a basildiginda 12 m catidan 27 m dunya yuksekligine (15 m kalkis farki) yukselir.
- 90 saniyelik tek yonlu sehir akisinda sol/sag tuslari veya ekranda yatay surukleme ile hareket edilir.
- TERMAL: hafif renk filtresi ve hedef kamerasini acar.
- TARA: basili tutulur; merkez nisanla uyusan bir trafik araci 2.5 s taranir.
- Rastgele %25 kurgusal hedef; dogru tarama +100 +150, yanlis -75 (puan sifirin altina inmez).
- Sure bitince oyun puan ekraninda dogru/yanlis tespit sayisini gosterir.

## Teknik durum / onemli not
- Giris akisi, kontrol dugmeleri, dusuk maliyetli terminal filtre, arac olusturma ve tarama mantigi `index.html` icindedir.
- `models/police-helicopter.glb` yuklenmeye calisilir. Bu dosya henuz bu dala eklenmemistir; bu nedenle **dusuk poligonlu gecici helikopter modeli** kullanilir. GLB eklenince otomatik yuklenir.
- Mevcut sehir ve trafik sistemini tekrar kullanir. Hava perspektifi mevcut Three.js kamerasi ile saglanir.
- Bu bir test iskeleti entegrasyonudur. iOS Safari/WebGL sahasinda FPS, rotor ekseni, cati geometrisi, hedef tarama kolayligi ve menuye donus testi yapilmalidir.
- Ozel test sitesi (chatgpt.site) bu dal ile bagli degildir; ona ayrica yayin aktarimi gereklidir.
- GLB icin orijinal Vututu-Devriye-Helikopteri.glb dosyasi kullanilabilir; rotor node adlari MainRotor/TailRotor olarak gorunmektedir.

## Kontrol listesi
[ ] Test dalina bagli ayri onizleme ortami olustur.
[ ] Orijinal GLB'yi `models/police-helicopter.glb` yoluna ekle.
[ ] iPhone'da kalkis, kamera, direksiyon, termal, 2.5 s tarama ve 90 s sonuc dongusunu dene.
[ ] Eski arac ve modlarda regresyon testi yap.
[ ] Ana dala gecis icin ayrica kullanici onayi al.
