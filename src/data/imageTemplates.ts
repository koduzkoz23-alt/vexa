export interface ImageTemplateItem {
  id: string;
  title: string;
  category: 'popular' | 'template';
  prompt: string;
  aspectRatioDefault: string;
  bgTone: string;
  accentTone: string;
}

export const IMAGE_TEMPLATES: ImageTemplateItem[] = [
  {
    id: 'anime-reaction-gif',
    title: 'Anime reaction GIF',
    category: 'popular',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#F4F1EA',
    accentTone: '#FF5D9E',
    prompt:
      "Yüklenen görsellerdeki özneleri 90'ların anime tarzında gösteren, kesintisiz döngülü bir GIF oluştur: ifade gücü yüksek gözler, sadeleştirilmiş yüz hatları, düz cel gölgelendirme, yumuşak renkler. Tamamen stilize edilmiş ve zaten tepki veren öznelerle başla. İfadeye özgü yüz deformasyonlarına ve eğlenceli görsel efektlere yer vererek duyguyu akıcı bir şekilde yoğunlaştır ve son derece abartılı bir zirveye taşı. Ardından, ifadeyi asla nötrleştirmeden hafifçe yumuşatıp başlangıç pozuna geri dönerek kesintisiz bir döngü oluştur. Zirveye çıkışta ve geri dönüşte yumuşak geçişler kullan. Öznelerin kimliğini, çizgi işçiliğini ve kadrajı tutarlı tut. Fotogerçekçilik olmasın. Önce \"Nasıl tepki vermek istiyorsun?\" diye sor ve emoji seçenekleri sun.",
  },
  {
    id: 'kus-bakisi',
    title: 'Kuş bakışı',
    category: 'popular',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#3F6C22',
    accentTone: '#A3E635',
    prompt:
      'Yüklenen fotoğraftaki özneyi tam tepeden, doğrudan 90 derece kuş bakışı açıyla yeniden kadrajla. Doğal gün ışığı, canlı çimen ve çevre dokusuyla yüksek netlikte gerçekçi bir üstten çekim perspektifi kur.',
  },
  {
    id: 'koleksiyonluk-teneke-kutu',
    title: 'Koleksiyonluk teneke kutu',
    category: 'popular',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#B5CEB2',
    accentTone: '#D4A373',
    prompt:
      'Fotoğraftaki temayı ve objeleri, kapağı açık fırçalanmış metal bir koleksiyonluk teneke kutunun içine düzenli bölmelerle yerleştirilmiş minyatür hatıra fotoğrafları, figür ve aksesuarlar halinde tasarla.',
  },
  {
    id: '80lere-donus',
    title: "80'lere dönüş",
    category: 'popular',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#6F5A4F',
    accentTone: '#F472B6',
    prompt:
      "Özneyi 1980'lerin analog stüdyo portresi estetiğine dönüştür: kabarık dalgalı saçlar, kot ceket, pastel neon vurgular, hafif film greni ve sıcak flaş aydınlatması.",
  },
  {
    id: 'karikatur',
    title: 'Karikatür',
    category: 'popular',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#2E8BC0',
    accentTone: '#FBBF24',
    prompt:
      'Yüklenen portreyi sıcak, ifadeli ve büyük gözlü dijital 3D karikatür stiline uyarla. Karakterin yüz hatlarını ve kişisel aksesuarlarını koruyarak canlı renklerle stilize et.',
  },
  {
    id: 'eskiz',
    title: 'Eskiz',
    category: 'template',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#F5F5F4',
    accentTone: '#F59E0B',
    prompt:
      'Görseli temiz beyaz kağıt üzerinde akıcı siyah mürekkep konturları ve minimal renk dokunuşlarıyla sade, sevimli bir el çizimi eskize dönüştür.',
  },
  {
    id: 'cikartmalar',
    title: 'Çıkartmalar',
    category: 'popular',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#FAFAFA',
    accentTone: '#EA580C',
    prompt:
      'Fotoğraftaki özne ve öğelerden beyaz kenarlı, parlak vinil dokulu, neşeli kalıp kesim çıkartma (sticker) seti oluştur.',
  },
  {
    id: 'fotograf-kabini',
    title: 'Fotoğraf kabini',
    category: 'popular',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#262626',
    accentTone: '#E5E5E5',
    prompt:
      'Özneleri yüksek kontrastlı, samimi ve nostaljik siyah-beyaz fotoğraf kabini şeridi estetiğiyle, sert flaş ve hafif film dokusuyla görüntüle.',
  },
  {
    id: 'y2k-dijital-makine',
    title: 'Y2K dijital fotoğraf makinesi',
    category: 'popular',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#9AA8BC',
    accentTone: '#F472B6',
    prompt:
      '2000 başları kompakt dijital kamera flaşı, hafif soğuk renk dengesi, parıltılı yüzeyler ve Y2K dönemine özgü stil detaylarıyla fotoğrafa retro bir hava kazandır.',
  },
  {
    id: 'anime',
    title: 'Anime',
    category: 'popular',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#1E294D',
    accentTone: '#FB923C',
    prompt:
      'Sahneyi derin gece-gün batımı kontrastı, dinamik kamera açısı ve keskin gölgelendirmeli modern bir anime karesine dönüştür.',
  },
  {
    id: '70ler-tarzi-portre',
    title: "70'ler tarzı portre",
    category: 'template',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#9C7B5C',
    accentTone: '#D97706',
    prompt:
      "1970'lerin sıcak Kodachrome renk paleti, altın saat güneş ışığı, süet ceket ve pilot gözlük estetiğiyle sinematik bir portre hazırla.",
  },
  {
    id: 'empresyonist-tablo',
    title: 'Empresyonist tablo',
    category: 'template',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#8DA4C4',
    accentTone: '#F59E0B',
    prompt:
      'Görseli belirgin yağlı boya fırça darbeleri, güneş ışığının su ve cilt üzerindeki titreşen yansımalarıyla klasik bir empresyonist tabloya dönüştür.',
  },
  {
    id: 'pin-koleksiyonu',
    title: 'Pin koleksiyonu',
    category: 'template',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#9470C4',
    accentTone: '#FDE047',
    prompt:
      'Kişi veya objeleri altın ve gümüş çerçeveli parlak emaye yaka rozetleri (enamel pin) şeklinde tasarlayıp dokulu mor bir pano üzerine diz.',
  },
  {
    id: 'su-alti',
    title: 'Su altı',
    category: 'popular',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#5A4A3A',
    accentTone: '#7DD3FC',
    prompt:
      'Özneyi berrak suyun hemen altında, yüzeyden süzülen kırılmalı ışık oyunları (caustics) ve ince hava kabarcıklarıyla huzurlu bir portreye dönüştür.',
  },
  {
    id: '3d-avatar',
    title: '3D avatar',
    category: 'popular',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#1D74D6',
    accentTone: '#FB7185',
    prompt:
      'Fotoğraftaki kişiyi parlak stüdyo ışıklı, pürüzsüz stilize dokulu ve canlı bulut arka planlı sevimli bir 3D karaktere dönüştür.',
  },
  {
    id: 'maket-seti',
    title: 'Maket seti',
    category: 'template',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#D4D4D8',
    accentTone: '#22C55E',
    prompt:
      'Özneyi ve aksesuarlarını tek tek parçalara ayrılmış parlak plastik çerçeveli (sprue) ölçekli bir hobi maket kiti halinde düzenle.',
  },
  {
    id: '16-bitlik-atari',
    title: '16 bitlik atari oyunu',
    category: 'template',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#334155',
    accentTone: '#EF4444',
    prompt:
      "Sahneyi 1990'ların 16-bit arcade dövüş veya macera oyunu piksel sanatına, belirgin piksel konturları ve retro renk paletiyle uyarla.",
  },
  {
    id: 'el-yazisi-stili',
    title: 'El yazısı stili',
    category: 'template',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#60A5FA',
    accentTone: '#FFFFFF',
    prompt:
      'Fotoğrafın etrafına defter notu havasında temiz beyaz el yazısı oklar, küçük yıldızlar ve samimi açıklayıcı etiketler ekle.',
  },
  {
    id: 'makyaj-rehberi',
    title: 'Makyaj rehberi',
    category: 'template',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#9F8672',
    accentTone: '#FB7185',
    prompt:
      'Portre üzerindeki aydınlık bölgeleri ve renk tonlarını temiz stüdyo ışığı altında adım adım estetik bir rehber düzeninde sun.',
  },
  {
    id: 'karalama',
    title: 'Karalama',
    category: 'template',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#0F766E',
    accentTone: '#F8FAFC',
    prompt:
      'Özneyi minimal çizgili, noktalı gölgelemeli ve koyu tek renk zeminli modern illüstrasyon karalama stiline dönüştür.',
  },
  {
    id: 'kafasi-sallanan-figur',
    title: 'Kafası sallanan figürün',
    category: 'popular',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#27272A',
    accentTone: '#F472B6',
    prompt:
      'Kişiyi siyah dairesel tabanlı, abartılı başlı, parlak vinil koleksiyonluk bobblehead figür olarak sokak arka planında sahnele.',
  },
  {
    id: 'minik-ben',
    title: 'Minik ben',
    category: 'popular',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#3F2E26',
    accentTone: '#F59E0B',
    prompt:
      'Sıcak ahşap masa sahnesinde, büyük ölçekli orijinal öznenin etrafında küçük işler yapan minyatür kopyalar oluştur.',
  },
  {
    id: 'kesit',
    title: 'Kesit',
    category: 'template',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#D6CFC7',
    accentTone: '#2563EB',
    prompt:
      'Objeyi temiz endüstriyel teknik kesit (cutaway) illüstrasyonuna çevir; dış kabuğu yarıp iç mekanik ve elektronik katmanları etiketlerle göster.',
  },
  {
    id: 'fotograflari-iyilestir',
    title: 'Fotoğrafları iyileştir',
    category: 'popular',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#64748B',
    accentTone: '#FBBF24',
    prompt:
      'Eski, soluk veya düşük çözünürlüklü anı fotoğraflarının renk dengesini, keskinliğini ve doğal dokusunu orijinalliğini bozmadan onar.',
  },
  {
    id: 'seyahat-tutkusu',
    title: 'Seyahat tutkusu',
    category: 'template',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#C8A882',
    accentTone: '#38BDF8',
    prompt:
      'Fotoğrafı sıcak ahşap masa üzerinde el yazılı kartpostal, mühür ve seyahat hatırası objeleriyle bir anı kolajına dönüştür.',
  },
  {
    id: 'gece-flasi',
    title: 'Gece flaşı',
    category: 'template',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#18181B',
    accentTone: '#E4E4E7',
    prompt:
      'Gece sokak ortamında doğrudan kamera flaşıyla aydınlatılmış özne, derin arka plan gölgeleri ve samimi belgesel estetiği oluştur.',
  },
  {
    id: 'teknik-cizim-posteri',
    title: 'Teknik çizim posteri',
    category: 'template',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#0D47A1',
    accentTone: '#93C5FD',
    prompt:
      'Nesneyi kobalt mavisi mimari ozalit kağıdı üzerine ince beyaz vektörel tel kafes çizgileri ve milimetrik ölçü oklarıyla teknik poster haline getir.',
  },
  {
    id: 'renk-analizi',
    title: 'Renk analizi',
    category: 'template',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#A5B4FC',
    accentTone: '#F59E0B',
    prompt:
      'Portreyi 6 farklı mevsimsel ve arka plan renk paletini karşılaştıran 3x2 düzenli stüdyo renk analizi ızgarasında göster.',
  },
  {
    id: 'cizgi-roman',
    title: 'Çizgi roman',
    category: 'template',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#1D4ED8',
    accentTone: '#FACC15',
    prompt:
      'Sahneyi kalın çini mürekkebi çizgileri, canlı ana renkler ve klasik konuşma balonlarıyla enerjik bir çizgi roman karesine çevir.',
  },
  {
    id: 'anime-cizgi-romani',
    title: 'Anime çizgi romanı',
    category: 'template',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#A1A1AA',
    accentTone: '#27272A',
    prompt:
      'Siyah-beyaz mürekkep, screentone taramaları ve iki panelli esprili konuşma balonlarıyla klasik bir manga sayfası oluştur.',
  },
  {
    id: 'fantastik-gazete',
    title: 'Fantastik gazete',
    category: 'template',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#D6D3CD',
    accentTone: '#18181B',
    prompt:
      'Özneyi gotik başlıklı, siyah-beyaz baskı dokulu ve manşet puntolu büyülü bir vintage gazetenin ön sayfasına yerleştir.',
  },
  {
    id: 'film-seridi',
    title: 'Film şeridi',
    category: 'popular',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#0F172A',
    accentTone: '#94A3B8',
    prompt:
      'Sahneyi sinemaskop oranında üst üste iki kare, ince anamorfik ışık parlaması ve derin uzay/bilim kurgu film renk derecelendirmesiyle sun.',
  },
  {
    id: 'hipergercek-duvar-kagidi',
    title: 'Hipergerçek duvar kağıdı',
    category: 'popular',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#3F4E26',
    accentTone: '#BEF264',
    prompt:
      'Doğa veya uzay dokuları makro lens derinliği, mikroskobik yüzey ayrıntıları ve yüksek dinamik aralıkla duvar kağıdı kalitesinde işle.',
  },
  {
    id: 'el-fali',
    title: 'El falı',
    category: 'template',
    aspectRatioDefault: 'Otomatik',
    bgTone: '#F3EFE6',
    accentTone: '#B45309',
    prompt:
      'Temiz krem zemin üzerinde avuç içi çizgilerini ince geometrik etiketler ve anatomik/sembolik illüstrasyon hatlarıyla diyagrama dönüştür.',
  },
];
