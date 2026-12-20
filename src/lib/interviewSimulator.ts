export interface InterviewQuestion {
  id: string;
  question: string;
  context: string;
  sampleExpectedKeywords: string[];
}

export interface InterviewSession {
  role: string;
  level: string;
  totalQuestions: number;
  currentIndex: number;
  questions: InterviewQuestion[];
  answers: Array<{
    questionId: string;
    question: string;
    userAnswer: string;
    feedback: {
      score: number;
      strengths: string[];
      missing: string[];
      betterAnswer: string;
    };
  }>;
  status: 'setup' | 'active' | 'completed';
}

const QUESTION_BANK: Record<string, InterviewQuestion[]> = {
  'frontend': [
    {
      id: 'fe-1',
      question: 'React bileşenlerinde state yönetimi için useState ve useEffect hook\'larını kullanırken performans optimizasyonu adına nelere dikkat edersiniz?',
      context: 'React & Mimari',
      sampleExpectedKeywords: ['useCallback', 'useMemo', 're-render', 'dependency array'],
    },
    {
      id: 'fe-2',
      question: 'Tarayıcıda bir web sayfasının ilk yüklenme hızını (LCP ve FCP) artırmak için hangi stratejileri uygularsınız?',
      context: 'Performans & Web Vitals',
      sampleExpectedKeywords: ['lazy loading', 'code splitting', 'cdn', 'image optimization'],
    },
    {
      id: 'fe-3',
      question: 'TypeScript projelerinde `any` kullanımından kaçınmak neden önemlidir ve tip güvenliği (type safety) büyük ölçekli projelerde nasıl sürdürülür?',
      context: 'TypeScript & Tip Güvenliği',
      sampleExpectedKeywords: ['interface', 'type', 'generics', 'strict mode'],
    },
    {
      id: 'fe-4',
      question: 'CSS Grid ve Flexbox arasındaki temel farklar nelerdir? Hangi senaryoda hangisini tercih edersiniz?',
      context: 'CSS & Responsive Layout',
      sampleExpectedKeywords: ['1 boyutlu', '2 boyutlu', 'alignment', 'container'],
    },
    {
      id: 'fe-5',
      question: 'Asenkron JavaScript operasyonlarında (Promise, async/await) hata yönetimi (error handling) yaparken en iyi pratikler nelerdir?',
      context: 'JavaScript & Async',
      sampleExpectedKeywords: ['try/catch', 'reject', 'finally', 'network error'],
    },
  ],
  'stajyer': [
    {
      id: 'st-1',
      question: 'Kendinizden kısaca bahseder misiniz? Yazılım dünyasına ilginiz nasıl başladı ve öğrenmekten en çok keyif aldığınız teknoloji hangisi?',
      context: 'Genel Tanışma & Motivasyon',
      sampleExpectedKeywords: ['öğrenme tutkusu', 'projeler', 'merak', 'gelişim'],
    },
    {
      id: 'st-2',
      question: 'Git ve GitHub kullanarak bir takım projesinde ortak kod yazarken conflict (çakışma) ile karşılaştığınızda nasıl çözüm üretersiniz?',
      context: 'Versiyon Kontrolü & Ekip Çalışması',
      sampleExpectedKeywords: ['merge', 'rebase', 'conflict', 'pull request'],
    },
    {
      id: 'st-3',
      question: 'Temel HTML, CSS ve JavaScript kullanarak bugüne kadar geliştirdiğiniz en gurur duyduğunuz küçük proje neydi ve hangi zorlukları aştınız?',
      context: 'Pratik Deneyim & Problem Çözme',
      sampleExpectedKeywords: ['responsive', 'dom manipulation', 'debug', 'tasarım'],
    },
    {
      id: 'st-4',
      question: 'Yeni bir teknolojiyi veya kütüphaneyi öğrenmeniz gerektiğinde izlediğiniz adımlar nelerdir?',
      context: 'Öğrenme Agilitesi',
      sampleExpectedKeywords: ['dokümantasyon', 'küçük proje', 'video eğitim', 'pratik'],
    },
  ],
  'ik': [
    {
      id: 'ik-1',
      question: 'Daha önce bir ekip arkadaşınızla veya yöneticinizle teknik ya da iş süreçleri konusunda yaşadığınız bir anlaşmazlığı nasıl çözdünüz?',
      context: 'İletişim & Çatışma Çözme',
      sampleExpectedKeywords: ['empati', 'iletişim', 'ortak nokta', 'çözüm odaklı'],
    },
    {
      id: 'ik-2',
      question: 'Kısa ve uzun vadeli kariyer hedefleriniz nelerdir? 5 yıl sonra kendinizi nerede görüyorsunuz?',
      context: 'Kariyer Vizyonu',
      sampleExpectedKeywords: ['uzmanlık', 'liderlik', 'katkı', 'gelişim'],
    },
    {
      id: 'ik-3',
      question: 'Yoğun stres altında veya çok sıkı bir teslim tarihine (deadline) sahip olduğunuzda iş önceliklerini nasıl yönetirsiniz?',
      context: 'Zaman ve Stres Yönetimi',
      sampleExpectedKeywords: ['önceliklendirme', 'planlama', 'iletişim', 'sakinlik'],
    },
    {
      id: 'ik-4',
      question: 'Neden bu pozisyonda ve şirketimizde çalışmak istiyorsunuz? Sizi diğer adaylardan ayıran en önemli özellik nedir?',
      context: 'Şirket Uyumu & Öz Değerlendirme',
      sampleExpectedKeywords: ['değerler', 'tutku', 'katkı', 'uyum'],
    },
  ],
};

export function createInterviewSession(roleKey: string, level: string, count: number): InterviewSession {
  const bank = QUESTION_BANK[roleKey] || QUESTION_BANK['frontend'];
  const shuffled = [...bank].sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, Math.min(count, shuffled.length));

  return {
    role: roleKey === 'stajyer' ? 'Stajyer' : roleKey === 'ik' ? 'Genel İK Mülakatı' : 'Junior Frontend Developer',
    level,
    totalQuestions: selected.length,
    currentIndex: 0,
    questions: selected,
    answers: [],
    status: 'active',
  };
}

export function evaluateInterviewAnswer(
  question: InterviewQuestion,
  userAnswer: string
): { score: number; strengths: string[]; missing: string[]; betterAnswer: string } {
  const lower = userAnswer.toLowerCase();
  const matchedKeywords = question.sampleExpectedKeywords.filter((kw) => lower.includes(kw.toLowerCase()));
  const keywordRatio = question.sampleExpectedKeywords.length > 0
    ? matchedKeywords.length / question.sampleExpectedKeywords.length
    : 0.8;

  const lengthScore = Math.min(1, userAnswer.trim().length / 80);
  const rawScore = Math.round((keywordRatio * 0.7 + lengthScore * 0.3) * 45 + 50);
  const score = Math.min(98, Math.max(45, rawScore));

  const strengths: string[] = [];
  const missing: string[] = [];

  if (matchedKeywords.length > 0) {
    strengths.push(`Temel teknik terimler ve kavramlar (${matchedKeywords.join(', ')}) başarıyla değinilmiş.`);
  } else {
    strengths.push('İletişim dili akıcı ve anlaşılır.');
  }

  if (userAnswer.length > 120) {
    strengths.push('Cevap yeterli detay ve açıklama barındırıyor.');
  } else {
    missing.push('Cevap biraz kısa kalmış; gerçek hayattan örneklerle desteklenebilirdi.');
  }

  if (keywordRatio < 0.6) {
    missing.push(`Şu anahtar kavramlara daha fazla vurgu yapılabilirdi: ${question.sampleExpectedKeywords.join(', ')}.`);
  } else {
    strengths.push('Konuya hakimiyet ve terminoloji kullanımı oldukça başarılı.');
  }

  const betterAnswer = `Bu soruya yanıt verirken önce kısa bir tanım yapıp, ardından (${question.sampleExpectedKeywords.slice(0, 2).join(' ve ')}) gibi pratik teknik araçlarla nasıl optimize ettiğinizi somut bir örnekle açıklamanız mülakatçıyı çok daha fazla etkilerdi.`;

  return { score, strengths, missing, betterAnswer };
}

export function generateInterviewReportHtml(session: InterviewSession): string {
  const totalScore = session.answers.length > 0
    ? Math.round(session.answers.reduce((acc, curr) => acc + curr.feedback.score, 0) / session.answers.length)
    : 75;

  const scoreColor = totalScore >= 80 ? '#10b981' : totalScore >= 65 ? '#06b6d4' : '#f59e0b';

  const qaBlocks = session.answers
    .map(
      (ans, idx) => `
        <div style="background:#111827;border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:16px;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong style="color:#38bdf8;font-size:13px;">Soru ${idx + 1}: ${ans.question}</strong>
            <span style="background:${ans.feedback.score >= 75 ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)'};color:${ans.feedback.score >= 75 ? '#34d399' : '#fbbf24'};padding:3px 8px;border-radius:999px;font-size:11px;font-weight:700;">Puan: ${ans.feedback.score}/100</span>
          </div>
          <p style="color:#94a3b8;font-size:12px;margin-bottom:8px;"><strong>Cevabınız:</strong> ${ans.userAnswer}</p>
          <div style="background:rgba(255,255,255,0.03);border-radius:10px;padding:10px;font-size:12px;color:#cbd5e1;">
            <p style="color:#34d399;margin-bottom:4px;"><strong>✓ Güçlü Yönler:</strong> ${ans.feedback.strengths.join(' ')}</p>
            <p style="color:#f87171;margin-bottom:4px;"><strong>✕ Eksik Noktalar:</strong> ${ans.feedback.missing.join(' ') || 'Eksik tespit edilmedi.'}</p>
            <p style="color:#38bdf8;font-style:italic;"><strong>Örnek İdeal Yanıt:</strong> ${ans.feedback.betterAnswer}</p>
          </div>
        </div>
      `
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Vexa Mülakat Simülasyon Raporu</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #090d16;
      color: #f1f5f9;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      padding: 24px;
      line-height: 1.5;
    }
    .card {
      background: #111827;
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 18px;
      padding: 20px;
      margin-bottom: 20px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.5);
    }
    .score-circle {
      width: 90px;
      height: 90px;
      border-radius: 50%;
      border: 6px solid ${scoreColor};
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: rgba(0,0,0,0.4);
      box-shadow: 0 0 24px ${scoreColor}40;
    }
    .score-num {
      font-size: 26px;
      font-weight: 800;
      color: #ffffff;
      line-height: 1;
    }
    .score-sub {
      font-size: 10px;
      text-transform: uppercase;
      color: #94a3b8;
      font-weight: 600;
      margin-top: 2px;
    }
  </style>
</head>
<body>

  <div class="card">
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:16px;">
      <div>
        <span style="font-size:11px;font-weight:700;color:#06b6d4;text-transform:uppercase;">Vexa Mülakat Değerlendirmesi</span>
        <h1 style="font-size:20px;font-weight:800;color:#ffffff;margin-top:4px;">${session.role} (${session.level})</h1>
        <p style="font-size:12.5px;color:#94a3b8;margin-top:4px;">
          Toplam ${session.answers.length} soru tamamlandı. Teknik yeterlilik ve ifade yeteneği analiz edildi.
        </p>
      </div>
      <div class="score-circle">
        <div class="score-num">${totalScore}</div>
        <div class="score-sub">Genel Puan</div>
      </div>
    </div>
  </div>

  <div class="card">
    <h3 style="font-size:14px;font-weight:700;text-transform:uppercase;color:#38bdf8;margin-bottom:12px;">
      Soru Bazlı Detaylı Analiz & Geri Bildirimler
    </h3>
    ${qaBlocks}
  </div>

</body>
</html>`;
}
