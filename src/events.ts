import { Character, GameEvent, EventChoice } from './types';
import { Language } from './utils/translations';

export interface LocalizedString {
  en: string;
  ar: string;
  fr: string;
  es: string;
  ja: string;
}

export interface LocalizedEventChoice {
  label: LocalizedString;
  effect: (character: Character, world: any) => {
    outcome: LocalizedString;
    statChanges: {
      health?: number;
      happiness?: number;
      intelligence?: number;
      strength?: number;
      charisma?: number;
      mana?: number;
      money?: number;
      reputation?: number;
      fame?: number;
    };
  };
}

export interface LocalizedGameEvent {
  id: string;
  text: LocalizedString;
  category: 'childhood' | 'career' | 'relationship' | 'random' | 'race' | 'kingdom' | 'education';
  triggerCondition?: (character: Character, world: any) => boolean;
  choices: LocalizedEventChoice[];
}

export const LOCALIZED_EVENTS: LocalizedGameEvent[] = [
  // 1. Childhood Events
  {
    id: 'toy_magic',
    category: 'childhood',
    triggerCondition: (char) => {
      const age = char.alive ? (char.deathYear ? char.deathYear - char.birthYear : 0) : 0;
      return age < 14;
    },
    text: {
      en: 'You discover a dusty, glowing wooden toy in your family attic. As you touch it, it sparks and hovers in mid-air!',
      ar: 'اكتشفت لعبة خشبية مغبرة ومضيئة في علية عائلتك. عندما تلمسها، تتوهج وتحلق في الهواء!',
      fr: 'Vous découvrez un jouet en bois poussiéreux et brillant dans le grenier familial. Dès que vous le touchez, il crépite et plane dans les airs !',
      es: 'Descubres un juguete de madera polvoriento y brillante en el ático de tu familia. ¡Al tocarlo, chispea y flota en el aire!',
      ja: '家族の屋根裏部屋で、ほこりをかぶった光る木製のおもちゃを見つけました。触れると、火花を散らして空中に浮かび上がります！'
    },
    choices: [
      {
        label: {
          en: 'Try to control it with your mind',
          ar: 'حاول التحكم بها بعقلك',
          fr: 'Essayer de le contrôler par la pensée',
          es: 'Intenta controlarlo con tu mente',
          ja: '心の中でコントロールを試みる'
        },
        effect: (char) => {
          const success = char.mana > 12 || Math.random() < 0.5;
          if (success) {
            return {
              outcome: {
                en: 'The toy spins beautifully and lands in your hand. You feel a warm surge of energy.',
                ar: 'تدور اللعبة بشكل جميل وتهبط في يدك. تشعر بموجة دافئة من الطاقة.',
                fr: 'Le jouet tourne magnifiquement et atterrit dans votre main. Vous ressentez une vague d\'énergie chaleureuse.',
                es: 'El juguete gira hermosamente y aterriza en tu mano. Sientes una cálida oleada de energía.',
                ja: 'おもちゃは見事に回転してあなたの手に着地しました。温かいエネルギーのサージを感じます。'
              },
              statChanges: { mana: 4, intelligence: 3, happiness: 5 }
            };
          } else {
            return {
              outcome: {
                en: 'The toy sparks and zaps your finger, releasing a tiny cloud of purple soot!',
                ar: 'أطلقت اللعبة شرارة ولسعت إصبعك، مطلقة سحابة صغيرة من السخام الأرجوانزي!',
                fr: 'Le jouet fait des étincelles et vous pique le doigt, libérant un petit nuage de suie violette !',
                es: '¡El juguete suelta chispas y te da un calambre en el dedo, liberando una pequeña nube de hollín púrpura!',
                ja: 'おもちゃが火花を散らして指を刺激し、紫色のすすの小さな雲を放出しました！'
              },
              statChanges: { health: -2, happiness: -3, intelligence: 1 }
            };
          }
        }
      },
      {
        label: {
          en: 'Smash it with a stick to see what is inside',
          ar: 'حطمها بعصا لترى ما بداخلها',
          fr: 'Le fracasser avec un bâton pour voir ce qu\'il y a dedans',
          es: 'Rómpelo con un palo para ver qué hay dentro',
          ja: '棒で叩き割って中身を確かめる'
        },
        effect: () => ({
          outcome: {
            en: 'It shatters into colorful, non-magical sawdust. You satisfy your curiosity but the magic is gone.',
            ar: 'تتحطم اللعبة إلى نشارة خشب ملونة غير سحرية. لقد أشبعت فضولك ولكن السحر اختفى.',
            fr: 'Il se brise en sciure colorée non magique. Vous satisfaites votre curiosité, mais la magie s\'est envolée.',
            es: 'Se hace añicos en forma de serrín de colores no mágico. Satisfaces tu curiosidad, pero la magia se ha ido.',
            ja: 'カラフルで魔法ではないただのおがくずに砕け散りました。好奇心は満たされましたが、魔法は消えてしまいました。'
          },
          statChanges: { strength: 3, happiness: 2 }
        })
      },
      {
        label: {
          en: 'Show your parents',
          ar: 'أظهرها لوالديك',
          fr: 'Le montrer à vos parents',
          es: 'Muéstraselo a tus padres',
          ja: '両親に見せる'
        },
        effect: (char) => {
          const isNoble = char.isNoble;
          return {
            outcome: isNoble 
              ? {
                  en: 'Your noble parents smile and hire a tutor to inspect your potential.',
                  ar: 'يبتسم والداك النبلاء ويوظفان معلماً خاصاً لفحص إمكانياتك السحرية.',
                  fr: 'Vos parents nobles sourient et engagent un tuteur pour inspecter votre potentiel.',
                  es: 'Tus padres nobles sonríen y contratan a un tutor para inspeccionar tu potencial.',
                  ja: '高貴な両親は微笑み、あなたの適性を調べるために家庭教師を雇いました。'
                }
              : {
                  en: 'Your parents gasp, quickly wrap it in a cloth, and sell it for a few copper coins.',
                  ar: 'شهق والداك في دهشة، ولفاها بسرعة في قطعة قماش وباعاها مقابل بضع عملات نحاسية.',
                  fr: 'Vos parents retiennent leur souffle, l\'enveloppent rapidement dans un chiffon et le vendent pour quelques pièces de cuivre.',
                  es: 'Tus padres se sorprenden, lo envuelven rápidamente en un paño y lo venden por unas pocas monedas de cobre.',
                  ja: '両親は驚き、すぐに布に包んで数枚の銅貨と引き換えに売ってしまいました。'
                },
            statChanges: { money: isNoble ? 0 : 5, reputation: 2, happiness: 3 }
          };
        }
      }
    ]
  },
  {
    id: 'lost_forest',
    category: 'childhood',
    triggerCondition: (char) => {
      const age = char.alive ? (char.deathYear ? char.deathYear - char.birthYear : 0) : 0;
      return age < 14;
    },
    text: {
      en: 'While exploring the village boundary, you wander into the ancient Whispering Woods and lose your path.',
      ar: 'أثناء استكشاف حدود القرية، تهت في غابة "الهمس" القديمة وفقدت طريق العودة.',
      fr: 'En explorant les limites du village, vous vous égarez dans l\'ancienne Forêt des Murmures et perdez votre chemin.',
      es: 'Mientras exploras los límites de la aldea, te adentras en los antiguos Bosques Susurrantes y te pierdes.',
      ja: '村の境界を探索しているうちに、古代の「囁きの森」に入り込んでしまい、帰り道を見失ってしまいました。'
    },
    choices: [
      {
        label: {
          en: 'Climb a high oak tree to find your bearings',
          ar: 'تسلق شجرة بلوط عالية لتحديد اتجاهك',
          fr: 'Grimper sur un grand chêne pour retrouver votre chemin',
          es: 'Sube a un roble alto para orientarte',
          ja: '高いオークの木に登って方向を確かめる'
        },
        effect: () => ({
          outcome: {
            en: 'You spot your chimney smoke in the distance and learn to navigate by the stars.',
            ar: 'تلمح دخان مدخنة منزلك في الأفق وتتعلم كيفية التنقل مسترشداً بالنجوم.',
            fr: 'Vous apercevez la fumée de votre cheminée au loin et apprenez à vous repérer grâce aux étoiles.',
            es: 'Divisas el humo de tu chimenea a lo lejos y aprendes a guiarte por las estrellas.',
            ja: '遠くに煙突の煙が見え、星を頼りに進む方法を学びました。'
          },
          statChanges: { intelligence: 5, strength: 3, happiness: 2 }
        })
      },
      {
        label: {
          en: 'Wait and yell for help',
          ar: 'انتظر واصرخ طلباً للمساعدة',
          fr: 'Attendre et crier à l\'aide',
          es: 'Espera y grita pidiendo ayuda',
          ja: 'その場で待って大声で助けを呼ぶ'
        },
        effect: () => {
          const success = Math.random() < 0.6;
          if (success) {
            return {
              outcome: {
                en: 'A friendly woodcutter hears your shouts and guides you home, sharing a sweet berry pastry.',
                ar: 'يسمع حطاب ودود صراخك ويرشدك إلى المنزل، ويشاركك معجنات التوت الحلوة.',
                fr: 'Un bûcheron amical entend vos cris et vous raccompagne chez vous, en partageant une délicieuse tarte aux baies.',
                es: 'Un leñador amable escucha tus gritos y te guía a casa, compartiendo un pastel dulce de bayas.',
                ja: '親切な木こりがあなたの声を聞きつけ、甘いベリーのパイを分けてくれながら家まで送り届けてくれました。'
              },
              statChanges: { happiness: 4, reputation: 2 }
            };
          } else {
            return {
              outcome: {
                en: 'You spend a cold, terrifying night huddled in a hollow log before finding your way back at dawn.',
                ar: 'تقضي ليلة باردة ومرعبة متحصناً في جذع شجرة مجوف قبل أن تجد طريق عودتك عند الفجر.',
                fr: 'Vous passez une nuit froide et terrifiante blotti dans un tronc creux avant de retrouver votre chemin à l\'aube.',
                es: 'Pasas una noche fría y aterradora acurrucado en un tronco hueco antes de encontrar el camino de regreso al amanecer.',
                ja: '夜明けに道を見つけるまで、冷たくて恐ろしい夜を中が空洞になった丸太の中で震えながら過ごしました。'
              },
              statChanges: { health: -10, happiness: -10, strength: 2 }
            };
          }
        }
      },
      {
        label: {
          en: 'Eat some strange glowing blue mushrooms',
          ar: 'تناول بعض الفطر الأزرق الغريب المضيء',
          fr: 'Manger des champignons bleus luminescents étranges',
          es: 'Come unos extraños hongos azules que brillan',
          ja: '奇妙に光る青いきのこを食べる'
        },
        effect: () => {
          const rand = Math.random();
          if (rand < 0.3) {
            return {
              outcome: {
                en: 'Your eyes glow in the dark! You feel a permanent tingling sensation of raw magical mana.',
                ar: 'تتوهج عيناك في الظلام! تشعر بوخز دائم من طاقة المانا السحرية الخام.',
                fr: 'Vos yeux brillent dans le noir ! Vous ressentez une sensation de picotement permanent de mana magique pur.',
                es: '¡Tus ojos brillan en la oscuridad! Sientes una sensación permanente de hormigueo de puro maná mágico.',
                ja: '暗闇であなたの目が光り始めました！生の魔法マナが永続的にうずく感覚を覚えます。'
              },
              statChanges: { mana: 8, health: 5, happiness: 8 }
            };
          } else if (rand < 0.7) {
            return {
              outcome: {
                en: 'You have wild, feverish hallucinations of dancing pixies and wake up very sick at home.',
                ar: 'أصبت بهلاوس محمومة وجامحة لقصص جنيات راقصة واستيقظت مريضاً جداً في منزلك.',
                fr: 'Vous avez des hallucinations fiévreuses de lutins dansants et vous vous réveillez très malade chez vous.',
                es: 'Tienes alucinaciones febriles de duendes danzantes y te despiertas muy enfermo en casa.',
                ja: '踊る妖精の狂おしい幻覚を見て熱を出し、家でとても具合が悪い状態で目を覚ましました。'
              },
              statChanges: { health: -15, happiness: -5, intelligence: 4 }
            };
          } else {
            return {
              outcome: {
                en: 'They taste like sweet honey! You feel incredibly energetic and robust.',
                ar: 'كان مذاقها مثل العسل الحلو! تشعر بنشاط وقوة بدنية لا تصدق.',
                fr: 'Ils ont le goût de miel doux ! Vous vous sentez incroyablement énergique et robuste.',
                es: '¡Saben a miel dulce! Te sientes increíblemente enérgico y robusto.',
                ja: '甘い蜂蜜のような味がしました！驚くほどエネルギッシュで頑丈になった気がします。'
              },
              statChanges: { strength: 6, health: 8 }
            };
          }
        }
      }
    ]
  },

  // 2. School/Education Specific Events (Scribe Apprentice)
  {
    id: 'scribe_ink_spill',
    category: 'education',
    triggerCondition: (char) => char.education === 'Apprentice' || char.occupation === 'Mage Apprentice' || char.occupation === 'Alchemist Assistant',
    text: {
      en: 'While transcribing ancient legal archives, your quill slips and spills heavy, permanent black kraken ink all over a royal decree!',
      ar: 'أثناء نسخ الأرشيفات القانونية القديمة، انزلقت ريشتك وسكبت حبر الحبار الأسود الدائم على مرسوم ملكي هام!',
      fr: 'En transcrivant d\'anciennes archives juridiques, votre plume glisse et renverse de l\'encre de kraken noire et indélébile sur un décret royal !',
      es: '¡Mientras transcribes antiguos archivos legales, tu pluma se resbala y derrama tinta negra permanente de kraken sobre un decreto real!',
      ja: '古代の公文書を書き写している最中、ペンが滑って、消えない黒いクラーケンインクをロイヤル布告書の上にぶちまけてしまいました！'
    },
    choices: [
      {
        label: {
          en: 'Confess immediately to the Chief Archivist',
          ar: 'اعترف فوراً لرئيس الأرشيف والكتبة',
          fr: 'Confesser immédiatement l\'accident à l\'archiviste en chef',
          es: 'Confiesa de inmediato al archivero jefe',
          ja: 'すぐに主席司書に白状する'
        },
        effect: () => ({
          outcome: {
            en: 'The master sighs deeply. He respects your integrity, but forces you to clean the archives for a week.',
            ar: 'تنهد المعلم بعمق. لقد احترم أمانتك، لكنه أجبرك على تنظيف الأرشيف بأكمله لمدة أسبوع كامل.',
            fr: 'Le maître soupire profondément. Il respecte votre honnêteté, mais vous oblige à nettoyer les archives pendant une semaine.',
            es: 'El maestro suspira profundamente. Respeta tu integridad, pero te obliga a limpiar los archivos durante una semana.',
            ja: '師匠は深くため息をつきました。あなたの誠実さを尊重してくれましたが、罰として1週間アーカイブの掃除をさせられました。'
          },
          statChanges: { reputation: 6, happiness: -4, discipline: 5 }
        })
      },
      {
        label: {
          en: 'Attempt to forge the spoiled copy perfectly',
          ar: 'حاول تزوير النسخة التالفة بشكل متقن',
          fr: 'Tenter de falsifier parfaitement la copie gâchée',
          es: 'Intenta falsificar la copia dañada a la perfección',
          ja: '台無しになったコピーを完璧に偽造しようと試みる'
        },
        effect: (char) => {
          const success = char.intelligence > 35;
          if (success) {
            return {
              outcome: {
                en: 'With steady hands, you replicate the script flawlessly. No one notices, and you learn a lot about diplomacy.',
                ar: 'بيدين ثابتتين، قمت بنسخ المخطوطة بلا أي خطأ. لم يلاحظ أحد ذلك، وتعلمت الكثير عن فنون الدبلوماسية.',
                fr: 'D\'une main sûre, vous répliquez l\'écriture à la perfection. Personne ne remarque rien, et vous apprenez beaucoup sur la diplomatie.',
                es: 'Con manos firmes, replicas la escritura a la perfección. Nadie lo nota y aprendes mucho sobre diplomacia.',
                ja: '震えない手で、完璧に筆跡を再現しました。誰にも気づかれず、交渉術について多くを学びました。'
              },
              statChanges: { intelligence: 6, charisma: 4, happiness: 5 }
            };
          } else {
            return {
              outcome: {
                en: 'Your handwriting is sloppy! The Chief Archivist catches you and fines you 10 gold for defacing royal property.',
                ar: 'كان خطك رديئاً! كشفك رئيس الأرشيف وفرض عليك غرامة بقيمة 10 عملات ذهبية لتشويه ممتلكات ملكية.',
                fr: 'Votre écriture est bâclée ! L\'archiviste en chef vous attrape et vous inflige une amende de 10 pièces d\'or.',
                es: '¡Tu caligrafía es descuidada! El archivero jefe te descubre y te multa con 10 monedas de oro por dañar propiedad real.',
                ja: 'あなたの筆跡は雑すぎました！主席司書に見つかり、王室の所有物を汚したとして10ゴールドの罰金を科されました。'
              },
              statChanges: { money: -10, reputation: -8, happiness: -6 }
            };
          }
        }
      }
    ]
  },
  {
    id: 'scribe_locked_vault',
    category: 'education',
    triggerCondition: (char) => char.education === 'Apprentice' || char.intelligence > 30,
    text: {
      en: 'You find a heavy, iron-bound trapdoor partially hidden under a dusty wool rug in the library basement.',
      ar: 'عثرت على باب سري ثقيل مغلق بالحديد، مخفي جزئياً تحت سجادة صوفية مغبرة في قبو المكتبة.',
      fr: 'Vous trouvez une trappe lourde et cerclée de fer partiellement cachée sous un tapis de laine poussiéreux dans le sous-sol de la bibliothèque.',
      es: 'Encuentras una trampilla pesada reforzada con hierro parcialmente oculta bajo una alfombra de lana polvorienta en el sótano de la biblioteca.',
      ja: '図書館の地下室で、ほこりっぽい羊毛の絨毯の下に隠されていた、鉄で補強された重い跳ね戸を見つけました。'
    },
    choices: [
      {
        label: {
          en: 'Pick the rusty latch with your writing tools',
          ar: 'افتح المزلاج الصدئ باستخدام أدوات الكتابة الخاصة بك',
          fr: 'Crocheter le loquet rouillé avec vos outils d\'écriture',
          es: 'Fuerza el pestillo oxidado con tus herramientas de escritura',
          ja: '筆記用具を使って錆びた掛け金をこじ開ける'
        },
        effect: (char) => {
          const success = char.intelligence > 40 || Math.random() < 0.4;
          if (success) {
            return {
              outcome: {
                en: 'Click! The door pops open. Inside, you find a pouch containing 35 gold coins and an ancient chart.',
                ar: 'طقطقة! انفتح الباب. بالداخل، وجدت كيساً يحتوي على 35 عملة ذهبية وخريطة أثرية قديمة.',
                fr: 'Clic ! La porte s\'ouvre. À l\'intérieur, vous trouvez une bourse contenant 35 pièces d\'or et une carte ancienne.',
                es: '¡Clic! La trampilla se abre. Dentro encuentras una bolsa con 35 monedas de oro y un mapa antiguo.',
                ja: 'カチッ！戸が開きました。中には35ゴールド入りのポーチと、古代の海図がありました。'
              },
              statChanges: { money: 35, intelligence: 5, happiness: 8 }
            };
          } else {
            return {
              outcome: {
                en: 'Snap! You break your fine silver ink-stirrer inside the lock. You gain nothing but regret.',
                ar: 'كسر! لقد كَسرت أداة تحريك الحبر الفضية الفاخرة داخل القفل. لم تكسب شيئاً سوى الندم وخسرت ثمن الأداة.',
                fr: 'Crac ! Vous cassez votre agitateur d\'encre en argent dans la serrure. Vous n\'y gagnez que des regrets.',
                es: '¡Clac! Rompes tu fino agitador de tinta de plata dentro de la cerradura. No ganas nada más que arrepentimiento.',
                ja: 'パキッ！鍵穴の中で上質な銀のインクかき混ぜ棒を折ってしまいました。後悔以外何も得られませんでした。'
              },
              statChanges: { money: -5, happiness: -4 }
            };
          }
        }
      },
      {
        label: {
          en: 'Report the trapdoor to the Master Scribe',
          ar: 'أبلغ المعلم الكاتب عن وجود الباب السري',
          fr: 'Signaler la trappe au maître scribe',
          es: 'Informa de la trampilla al maestro escribano',
          ja: 'マスター写本師に跳ね戸のことを報告する'
        },
        effect: () => ({
          outcome: {
            en: 'The Master praises your honesty and grants you a small stipend of 15 gold coins for safety vigilance.',
            ar: 'أشاد المعلم بأمانتك ومنحك مكافأة صغيرة قدرها 15 عملة ذهبية تقديراً ليقظتك الأمنية.',
            fr: 'Le Maître salue votre honnêteté et vous accorde une petite récompense de 15 pièces d\'or pour votre vigilance.',
            es: 'El maestro alaba tu honestidad y te concede un pequeño estipendio de 15 monedas de oro por tu vigilancia.',
            ja: 'マスターはあなたの誠実さを称賛し、安全確認の報酬として15ゴールドの小遣いをくれました。'
          },
          statChanges: { money: 15, reputation: 8, happiness: 4 }
        })
      }
    ]
  },

  // 3. School/Education Specific Events (Academy Student)
  {
    id: 'academy_debate',
    category: 'education',
    triggerCondition: (char) => char.education === 'Academy' || char.intelligence > 45,
    text: {
      en: 'The Grand Academy hosts its annual Tournament of Rhetoric. You are nominated to debate the leading scholar of Eldoria on kingdom governance.',
      ar: 'تستضيف الأكاديمية الكبرى دورتها السنوية للمناظرات والخطابة. تم ترشيحك لمناظرة كبير علماء "إلدوريا" حول شؤون الحكم.',
      fr: 'La Grande Académie organise son Tournoi de Rhétorique annuel. Vous êtes nommé pour débattre avec le plus grand érudit d\'Eldoria sur la gouvernance du royaume.',
      es: 'La Gran Academia organiza su Torneo anual de Retórica. Eres nominado para debatir con el principal erudito de Eldoria sobre la gobernanza del reino.',
      ja: '最高学術院で恒例の弁論大会が開催されます。あなたは王国の統治について、エルドリアを代表する一流の学者と討論する代表にノミネートされました。'
    },
    choices: [
      {
        label: {
          en: 'Rely on cold, complex economic statistics',
          ar: 'الاعتماد على إحصائيات اقتصادية معقدة وجافة',
          fr: 'S\'appuyer sur des statistiques économiques froides et complexes',
          es: 'Apóyate en estadísticas económicas frías y complejas',
          ja: '冷徹で複雑な経済統計を頼りに論理展開する'
        },
        effect: (char) => {
          const success = char.intelligence > 60 || Math.random() < 0.5;
          if (success) {
            return {
              outcome: {
                en: 'Your brilliant arguments leave the opponent speechless! The Dean crowns you the Rhetoric Master.',
                ar: 'حججك العبقرية تركت خصمك عاجزاً عن الكلام! توجك عميد الأكاديمية بلقب "سيد البلاغة".',
                fr: 'Vos arguments brillants laissent votre adversaire sans voix ! Le doyen vous couronne maître de la rhétorique.',
                es: '¡Tus brillantes argumentos dejan al oponente sin palabras! El decano te corona como maestro de la retórica.',
                ja: 'あなたの素晴らしい主張は相手をぐうの音も出ないほど圧倒しました！院長から「弁論マスター」の栄誉を授かりました。'
              },
              statChanges: { intelligence: 8, reputation: 10, fame: 8, happiness: 8 }
            };
          } else {
            return {
              outcome: {
                en: 'You confuse your own numbers! The audience snickers as you stutter. Your reputation drops.',
                ar: 'لقد تداخلت الأرقام عليك وأخطأت فيها! سخر الجمهور منك بينما كنت تتلعثم. تراجعت سمعتك.',
                fr: 'Vous vous emmêlez les pinceaux dans vos propres chiffres ! Le public ricane alors que vous bégayez.',
                es: '¡Te confundes con tus propios números! El público se burla mientras tartamudeas. Tu reputación cae.',
                ja: '自分で数字を言い間違えて混乱してしまいました！どもるあなたを見て観客がクスクス笑っています。評判が落ちました。'
              },
              statChanges: { reputation: -8, happiness: -5 }
            };
          }
        }
      },
      {
        label: {
          en: 'Charm the judges with dramatic theatrical gestures',
          ar: 'سحر الحكام بإيماءات مسرحية درامية وجذابة',
          fr: 'Charmer les juges par des gestes théâtraux dramatiques',
          es: 'Cautiva a los jueces con gestos teatrales dramáticos',
          ja: '演劇的な身振り手振りで審査員を魅了する'
        },
        effect: (char) => {
          const success = char.charisma > 55 || Math.random() < 0.4;
          if (success) {
            return {
              outcome: {
                en: 'The judges weep at your beautiful story. You win the grand prize of 50 gold coins!',
                ar: 'بكى الحكام تأثراً بقصتك البليغة الجميلة. فزت بالجائزة الكبرى البالغة 50 عملة ذهبية!',
                fr: 'Les juges pleurent à l\'écoute de votre magnifique histoire. Vous remportez le grand prix de 50 pièces d\'or !',
                es: 'Los jueces lloran ante tu hermosa historia. ¡Ganas el gran premio de 50 monedas de oro!',
                ja: '審査員たちはあなたの美しい語り口に涙を流しました。50ゴールドの大賞を獲得しました！'
              },
              statChanges: { money: 50, charisma: 8, reputation: 6, happiness: 10 }
            };
          } else {
            return {
              outcome: {
                en: 'The judges look irritated by your over-acting. You lose the debate and feel foolish.',
                ar: 'بدا على الحكام الانزعاج من مبالغتك في التمثيل. خسرت المناظرة وشعرت بالسخافة.',
                fr: 'Les juges semblent agacés par votre jeu d\'acteur excessif. Vous perdez le débat et vous vous sentez ridicule.',
                es: 'Los jueces parecen irritados por tu exageración teatral. Pierdes el debate y te sientes tonto.',
                ja: '審査員たちはあなたの過剰な演技にうんざりした様子です。討論に敗れ、恥ずかしい思いをしました。'
              },
              statChanges: { happiness: -4, charisma: -2 }
            };
          }
        }
      }
    ]
  },
  {
    id: 'academy_record_bribe',
    category: 'education',
    triggerCondition: (char) => char.education === 'Academy' || char.occupation === 'Guild Scribe' || char.occupation === 'Royal Accountant',
    text: {
      en: 'A wealthy grain merchant approaches you in secret, offering 45 gold coins to alter the regional tax books in his favor.',
      ar: 'اقترب منك تاجر حبوب ثري في خفاء، عارضاً عليك 45 عملة ذهبية لتعديل دفاتر الضرائب الإقليمية لصالحه.',
      fr: 'Un riche marchand de grains vous approche en secret, vous offrant 45 pièces d\'or pour falsifier les registres de taxes régionaux en sa faveur.',
      es: 'Un rico comerciante de grano se te acerca en secreto y te ofrece 45 monedas de oro para alterar los libros de impuestos regionales a su favor.',
      ja: '裕福な穀物商人が密かにあなたに近づき、地域の納税帳簿を都合よく改ざんする報酬として45ゴールドを提示してきました。'
    },
    choices: [
      {
        label: {
          en: 'Accept the gold pouch and alter the records',
          ar: 'اقبل كيس الذهب وقم بتعديل السجلات',
          fr: 'Accepter la bourse d\'or et modifier les registres',
          es: 'Acepta la bolsa de oro y altera los registros',
          ja: 'ゴールドの袋を受け取り、記録を書き換える'
        },
        effect: () => {
          const caught = Math.random() < 0.35;
          if (caught) {
            return {
              outcome: {
                en: 'The tax auditors inspect your inkwork and spot the fraud! You are stripped of 100 gold and your reputation is ruined.',
                ar: 'قام مفتشو الضرائب بفحص خط يدك واكتشفوا الاحتيال! تم تجريدك من 100 عملة ذهبية ودُمرت سمعتك تماماً.',
                fr: 'Les inspecteurs des impôts vérifient votre écriture et découvrent la fraude ! On vous retire 100 pièces d\'or et votre réputation est ruinée.',
                es: '¡Los auditores de impuestos inspeccionan tu caligrafía y descubren el fraude! Te despojan de 100 monedas de oro y tu reputación queda arruinada.',
                ja: '税務調査官に筆跡を精査され、不正が発覚しました！100ゴールドを没収され、名声は完全に失墜しました。'
              },
              statChanges: { money: -100, reputation: -25, happiness: -15, fame: -10 }
            };
          } else {
            return {
              outcome: {
                en: 'A perfect crime. You alter a single number, and pocket the shiny 45 gold coins safely.',
                ar: 'جريمة كاملة بلا دليل. قمت بتعديل رقم واحد فقط، ووضعت الـ 45 عملة ذهبية اللامعة في جيبك بأمان.',
                fr: 'Un crime parfait. Vous modifiez un seul chiffre et empochez les 45 pièces d\'or en toute sécurité.',
                es: 'Un crimen perfecto. Alteras un solo número y te guardas las relucientes 45 monedas de oro de forma segura.',
                ja: '完全犯罪です。数字を一つ書き換え、輝く45ゴールドを安全に懐に納めました。'
              },
              statChanges: { money: 45, happiness: 6, reputation: -4 }
            };
          }
        }
      },
      {
        label: {
          en: 'Refuse and report him to the City Watch',
          ar: 'ارفض العرض وأبلغ عنه حرس المدينة',
          fr: 'Refuser et le signaler à la garde de la ville',
          es: 'Recházalo e infórmalo a la guardia de la ciudad',
          ja: '断固拒否し、都市衛兵に彼を通報する'
        },
        effect: () => ({
          outcome: {
            en: 'The city magistrate rewards your honesty. The merchant is fined, and you receive 20 gold coins as a bounty.',
            ar: 'كافأ قاضي المدينة أمانتك العالية. تم تغريم التاجر، وحصلت أنت على 20 عملة ذهبية كمكافأة عينية.',
            fr: 'Le magistrat de la ville récompense votre intégrité. Le marchand est condamné à une amende et vous recevez 20 pièces d\'or.',
            es: 'El magistrado de la ciudad premia tu honestidad. El comerciante es multado y tú recibes 20 monedas de oro como recompensa.',
            ja: '都市の判事があなたの誠実さに報いてくれました。商人は罰金を科され、あなたには報奨金として20ゴールドが贈られました。'
          },
          statChanges: { money: 20, reputation: 12, fame: 5, happiness: 5 }
        })
      }
    ]
  },

  // 4. School/Education Specific Events (Mage Guild)
  {
    id: 'mage_imp_escape',
    category: 'education',
    triggerCondition: (char) => char.education === 'Mage Guild' || char.mana > 15,
    text: {
      en: 'While assisting in the summoning chambers, a rogue sulfur-imp slips past the warding runes and runs amok, setting historical books on fire!',
      ar: 'أثناء مساعدتك في غرف الاستدعاء، انسل عفريت كبريتي مارق عابراً رونات الحماية وبدأ في تدمير المكان، حارقاً الكتب التاريخية السحرية!',
      fr: 'En aidant dans les salles d\'invocation, un diablotin de soufre indiscipliné glisse à travers les runes de protection et s\'agite, mettant le feu aux livres historiques !',
      es: '¡Mientras asistes en las cámaras de invocación, un diablillo de azufre rebelde burla las runas de protección y causa estragos, prendiendo fuego a libros históricos!',
      ja: '召喚室の手伝いをしている最中、はぐれた硫黄インクの小悪魔が防護ルーンをすり抜けて暴れ回り、歴史的な魔術書に火を放ち始めました！'
    },
    choices: [
      {
        label: {
          en: 'Cast a Frost Nova spell to freeze it',
          ar: 'ألقِ تعويذة "نوفا الصقيع" لتجميده في مكانه',
          fr: 'Lancer un sort d\'éclat de givre pour le congeler',
          es: 'Lanza un hechizo de ráfaga de escarcha para congelarlo',
          ja: '氷結魔法（フロスト・ノヴァ）を唱えて氷漬けにする'
        },
        effect: (char) => {
          const success = char.mana > 30 || Math.random() < 0.6;
          if (success) {
            return {
              outcome: {
                en: 'Success! A burst of intense ice seals the imp in a block of ice, saving the valuable scrolls.',
                ar: 'نجاح باهر! جمدت موجة مكثفة من الجليد العفريت داخل كتلة ثلجية، منقذة المخطوطات السحرية القيمة.',
                fr: 'Réussite ! Une vague de glace intense enferme le diablotin dans un bloc de glace, sauvant les précieux parchemins.',
                es: '¡Éxito! Una ráfaga de hielo intenso sella al diablillo en un bloque de hielo, salvando los valiosos pergaminos.',
                ja: '成功です！激しい氷の爆発がインプを氷塊に閉じ込め、貴重な魔術書を救いました。'
              },
              statChanges: { mana: 6, intelligence: 4, reputation: 8, happiness: 6 }
            };
          } else {
            return {
              outcome: {
                en: 'You sneeze and misfire the spell, freezing the Master Sage\'s favorite writing desk instead!',
                ar: 'عطست وأخطأت في إلقاء التعويذة، مما أدى إلى تجميد مكتب الكتابة المفضل للحكيم الأكبر بدلاً منه!',
                fr: 'Vous éternuez et ratez votre sort, congelant le bureau préféré de l\'Archimage à la place !',
                es: '¡Estornudas y erras el hechizo, congelando el escritorio favorito del archimago en su lugar!',
                ja: 'くしゃみをして魔法のコントロールを誤り、代わりに賢者のお気に入りの執筆机を凍らせてしまいました！'
              },
              statChanges: { reputation: -10, happiness: -6 }
            };
          }
        }
      },
      {
        label: {
          en: 'Tackle it with a wet wool blanket',
          ar: 'انقض عليه ببطانية صوفية مبللة لشل حركته',
          fr: 'Le plaquer au sol avec une couverture en laine mouillée',
          es: 'Atápalo con una manta de lana mojada',
          ja: '濡れた羊毛の毛布でタックルして押さえ込む'
        },
        effect: (char) => {
          const success = char.strength > 45 || Math.random() < 0.5;
          if (success) {
            return {
              outcome: {
                en: 'You physically pin the screaming beast down and smother its sparks. Smelly but highly effective.',
                ar: 'لقد قيدت الوحش الصارخ جسدياً وأطفأت شراراته النارية. رائحة كريهة ولكنها فعالة للغاية.',
                fr: 'Vous plaquez physiquement la bête hurlante au sol et étouffez ses étincelles. Malodorant mais très efficace.',
                es: 'Atrapas físicamente a la criatura chillona y sofocas sus chispas. Huele mal, pero es sumamente efectivo.',
                ja: '叫ぶインプを力ずくで押さえ込み、火花を消し止めました。焦げ臭いですが非常に効果的でした。'
              },
              statChanges: { strength: 6, reputation: 5, happiness: 5 }
            };
          } else {
            return {
              outcome: {
                en: 'The imp burns a hole right through your blanket and singes your arm terribly!',
                ar: 'أحرق العفريت حفرة مباشرة عبر بطانيتك ولسع ذراعك بشدة!',
                fr: 'Le diablotin brûle la couverture et vous brûle douloureusement le bras !',
                es: '¡El diablillo quema la manta y te quema dolorosamente el brazo!',
                ja: 'インプは毛布を焼き破り、あなたの腕をひどく火傷させました！'
              },
              statChanges: { health: -15, happiness: -8 }
            };
          }
        }
      }
    ]
  },
  {
    id: 'mage_unstable_brew',
    category: 'education',
    triggerCondition: (char) => char.education === 'Mage Guild' || char.intelligence > 35,
    text: {
      en: 'A bubbling cauldron of liquid mana potion begins turning neon purple and shaking violently—it is about to detonate!',
      ar: 'بدأ مرجل يغلي من جرعة مانا السائلة في التحول إلى اللون الأرجواني الفسفوري ويهتز بعنف - إنه على وشك الانفجار!',
      fr: 'Un chaudron bouillonnant de potion de mana liquide commence à devenir violet fluo et à trembler violemment : il est sur le point d\'exploser !',
      es: '¡Un caldero hirviente de poción de maná líquido empieza a ponerse de color púrpura neón y a temblar violentamente: está a punto de estallar!',
      ja: 'ぐつぐつ煮え立つ液体マナの調合大釜がネオンパープル色に変化し、激しく揺れ始めました。今にも爆発しそうです！'
    },
    choices: [
      {
        label: {
          en: 'Toss a stabilizing block of raw salt',
          ar: 'ألقِ قالب ملح خام مستقر لتهدئة التفاعل',
          fr: 'Jeter un bloc de sel brut stabilisant',
          es: 'Lanza un trozo de sal bruta estabilizadora',
          ja: '安定化作用のある生の塩塊を投げ入れる'
        },
        effect: (char) => {
          const success = char.intelligence > 48 || Math.random() < 0.55;
          if (success) {
            return {
              outcome: {
                en: 'Perfect timing! The potion stabilizes into a beautiful clear turquoise. The guild records your formula with honors.',
                ar: 'توقيت مثالي! استقرت الجرعة لتتحول إلى لون فيروزي شفاف جميل. سجلت النقابة صيغتك بمرتبة الشرف.',
                fr: 'Timing parfait ! La potion se stabilise en un magnifique turquoise limpide. La guilde enregistre votre formule avec les honneurs.',
                es: '¡Sincronización perfecta! La poción se estabiliza en un hermoso tono turquesa claro. El gremio registra tu fórmula con honores.',
                ja: '完璧なタイミングです！調合液は美しい澄んだターコイズ色に安定しました。ギルドはあなたの作成した配合を名誉とともに記録しました。'
              },
              statChanges: { intelligence: 6, reputation: 10, happiness: 6 }
            };
          } else {
            return {
              outcome: {
                en: 'You throw it too late! Boom! The cauldron explodes, coating your face in blue goo that leaves you sick.',
                ar: 'لقد ألقيتها بعد فوات الأوان! بووم! انفجر المرجل، مغطياً وجهك بمادة هلامية زرقاء تسببت في مرضك.',
                fr: 'Vous l\'avez jeté trop tard ! Boum ! Le chaudron explose, vous recouvrant le visage d\'une glu bleue qui vous rend malade.',
                es: '¡La lanzaste demasiado tarde! ¡Boom! El caldero explota, cubriéndote la cara con una sustancia pegajosa azul que te enferma.',
                ja: '投げるのが遅すぎました！ドカン！大釜が爆発し、顔が青いネバネバに覆われて具合が悪くなりました。'
              },
              statChanges: { health: -12, happiness: -6, reputation: -4 }
            };
          }
        }
      },
      {
        label: {
          en: 'Drink a mouthful to absorb the raw power!',
          ar: 'تجرع جرعة من الخليط لامتصاص الطاقة الخام مباشرة!',
          fr: 'En boire une gorgée pour absorber la puissance brute !',
          es: '¡Bebe un trago para absorber el poder puro!',
          ja: '生の魔力を吸収するため、一口飲み干す！'
        },
        effect: () => {
          const rand = Math.random();
          if (rand < 0.25) {
            return {
              outcome: {
                en: 'Astral mutation! Your body absorbs the pure arcane force. You feel incredible magic surge through your blood!',
                ar: 'طفرة نجمية سحرية! امتص جسدك القوة الغامضة النقية. تشعر باندفاع سحر مذهل في دمائك!',
                fr: 'Mutation astrale ! Votre corps absorbe la force arcane pure. Vous ressentez une vague de magie incroyable couler dans votre sang !',
                es: '¡Mutación astral! Tu cuerpo absorbe la fuerza arcana pura. ¡Sientes un torrente de magia increíble correr por tu sangre!',
                ja: 'アストラル変異！あなたの肉体が純粋な秘術の力を吸収しました。信じられないほどの魔術の奔流が体中を駆け巡るのを感じます！'
              },
              statChanges: { mana: 25, health: 15, happiness: 12 }
            };
          } else {
            return {
              outcome: {
                en: 'Your body rejects the liquid magic! You spend three days vomiting sparkling pink mana droplets in absolute pain.',
                ar: 'رفض جسدك السحر السائل! قضيت ثلاثة أيام تتقيأ قطرات مانا وردية متلألئة في ألم مطلق.',
                fr: 'Votre corps rejette la magie liquide ! Vous passez trois jours à vomir des gouttes de mana rose étincelantes dans une douleur absolue.',
                es: '¡Tu cuerpo rechaza la magia líquida! Pasas tres días vomitando gotas brillantes de maná rosa bajo un dolor absoluto.',
                ja: '肉体が液状魔法を拒絶しました！激痛の中、ピンク色の輝くマナの滴を吐き出しながら3日間苦しみました。'
              },
              statChanges: { health: -25, happiness: -15, mana: -3 }
            };
          }
        }
      }
    ]
  },

  // 5. General Adult Events
  {
    id: 'goblin_raid',
    category: 'random',
    triggerCondition: (char) => {
      const age = char.alive ? (char.deathYear ? char.deathYear - char.birthYear : 0) : 0;
      return age >= 14 && age < 60;
    },
    text: {
      en: 'Alarms ring! A raiding party of screeching cave goblins descends upon your neighborhood, pillaging barns and storage cellars.',
      ar: 'رن جرس الإنذار! نزلت فرقة مداهمة من عفاريت الكهوف الصارخة على قريتك، تنهب الحظائر ومخازن الطعام.',
      fr: 'Les alarmes retentissent ! Un groupe de pillards gobelins des cavernes hurlants s\'abat sur votre quartier, pillant granges et caves.',
      es: '¡Suenan las alarmas! Una banda de asalto de chillones duendes de las cavernas desciende sobre tu vecindario, saqueando graneros y bodegas.',
      ja: '警報が鳴り響きます！金切り声を上げる洞窟ゴブリンの襲撃隊が近隣に押し寄せ、納屋や備蓄倉庫を略奪し始めました！'
    },
    choices: [
      {
        label: {
          en: 'Grab a pitchfork and defend your home!',
          ar: 'امسك مذراة ودافع عن منزلك بكل شجاعة!',
          fr: 'Attraper une fourche et défendre votre maison !',
          es: '¡Agarra una horca y defiende tu hogar!',
          ja: '熊手を手に取り、家を守るために立ち向かう！'
        },
        effect: (char) => {
          const success = char.strength > 45 || Math.random() < 0.4;
          if (success) {
            return {
              outcome: {
                en: 'You bravely drive back two goblins with fierce jabs! The village hails you as a local hero.',
                ar: 'لقد طردت شجعان عفريتين بضربات عنيفة! أشادت بك القرية كبطل محلي.',
                fr: 'Vous repoussez courageusement deux gobelins à coups de fourche ! Le village vous salue comme un héros local.',
                es: '¡Ahuyentas valientemente a dos duendes con feroces estocadas! La aldea te aclama como un héroe local.',
                ja: '鋭い突きで勇敢に2匹のゴブリンを撃退しました！村人たちはあなたを地元の英雄と称えています。'
              },
              statChanges: { strength: 6, reputation: 8, fame: 5, happiness: 6 }
            };
          } else {
            return {
              outcome: {
                en: 'A sneaky goblin bites your ankle and steals 15 gold coins before retreating into the dark!',
                ar: 'عضك عفريت متسلل من كاحلك وسرق 15 عملة ذهبية قبل أن يتراجع فاراً في الظلام!',
                fr: 'Un gobelin sournois vous mord la cheville et vous vole 15 pièces d\'or avant de s\'enfuir dans l\'obscurité !',
                es: '¡Un duende astuto te muerde el tobillo y te roba 15 monedas de oro antes de retirarse a la oscuridad!',
                ja: '卑劣なゴブリンに足首を噛まれ、闇に消え去る前に15ゴールドを盗まれてしまいました！'
              },
              statChanges: { health: -12, money: Math.max(-char.money, -15), happiness: -8 }
            };
          }
        }
      },
      {
        label: {
          en: 'Hide under the floorboards with your valuables',
          ar: 'اختبئ تحت ألواح الأرضية مع ممتلكاتك الثمينة',
          fr: 'Se cacher sous le plancher avec vos objets de valeur',
          es: 'Escóndete bajo las tablas del suelo con tus pertenencias',
          ja: '貴重品を持って床下に隠れる'
        },
        effect: () => ({
          outcome: {
            en: 'The goblins ransack your kitchen but miss your hiding spot. You survive unscathed but feel cowardly.',
            ar: 'فتش العفاريت مطبخك وعاثوا فيه فساداً لكنهم لم يجدوا مخبأك. لقد نجوت بجلدك لكنك تشعر بالجبن.',
            fr: 'Les gobelins saccagent votre cuisine mais manquent votre cachette. Vous survivez indemne mais vous vous sentez lâche.',
            es: 'Los duendes saquean tu cocina pero no encuentran tu escondite. Sobrevives ileso, pero te sientes cobarde.',
            ja: 'ゴブリンは台所を荒らし回りましたが、隠れ家は見落とされました。無傷で生き延びましたが、臆病な自分に落胆します。'
          },
          statChanges: { happiness: -2, reputation: -4 }
        })
      }
    ]
  },
  {
    id: 'mysterious_merchant',
    category: 'random',
    triggerCondition: (char) => {
      const age = char.alive ? (char.deathYear ? char.deathYear - char.birthYear : 0) : 0;
      return age >= 14;
    },
    text: {
      en: 'A hooded merchant travelling on a giant beetle stops you on the road, offering a sealed black stone jar with ancient runes.',
      ar: 'أوقفك تاجر ملثم يسافر على متن خنفساء عملاقة على الطريق، عارضاً عليك جرة حجرية سوداء مغلقة برموز أثرية غامضة.',
      fr: 'Un marchand encapuchonné voyageant sur un scarabée géant vous arrête sur la route, vous proposant une jarre en pierre noire scellée de runes anciennes.',
      es: 'Un comerciante encapuchado que viaja sobre un escarabajo gigante te detiene en el camino y te ofrece una vasija de piedra negra sellada con runas antiguas.',
      ja: '巨大なカブトムシに乗って旅する、フードをかぶった商人が道端であなたを呼び止め、古代のルーンが刻まれた密封された黒い石の壺を差し出してきました。'
    },
    choices: [
      {
        label: {
          en: 'Buy the jar for 40 gold coins',
          ar: 'اشترِ الجرة مقابل 40 عملة ذهبية',
          fr: 'Acheter la jarre pour 40 pièces d\'or',
          es: 'Compra la vasija por 40 monedas de oro',
          ja: '40ゴールドで壺を購入する'
        },
        effect: (char) => {
          if (char.money < 40) {
            return {
              outcome: {
                en: 'You do not have enough gold. The merchant scoffs, whisks his cloak, and vanishes in a puff of green smoke.',
                ar: 'ليس لديك ما يكفي من الذهب. سخر التاجر منك، ولوح بعباءته واختفى في سحابة من الدخان الأخضر.',
                fr: 'Vous n\'avez pas assez d\'or. Le marchand se moque de vous, fait tournoyer sa cape et disparaît dans un nuage de fumée verte.',
                es: 'No tienes suficiente oro. El comerciante se burla, agita su capa y desaparece en una nube de humo verde.',
                ja: 'ゴールドが足りません。商人は鼻で笑い、マントを翻すと、緑色の煙とともに消え去ってしまいました。'
              },
              statChanges: { happiness: -2 }
            };
          }
          const rand = Math.random();
          if (rand < 0.4) {
            return {
              outcome: {
                en: 'You open it to find a radiant elixir! Drinking it permanently boosts your life force.',
                ar: 'فتحتها لتجد إكسيراً سحرياً متوهجاً! شربك له يعزز قوة حياتك وصحتك بشكل دائم.',
                fr: 'Vous l\'ouvrez et trouvez un élixir radieux ! Le boire renforce durablement votre force vitale.',
                es: '¡La abres y encuentras un elixir radiante! Beberlo aumenta permanentemente tu fuerza vital.',
                ja: '開けると光り輝くエリクサーが入っていました！飲むと、あなたの生命力が永久に強化されました。'
              },
              statChanges: { money: -40, health: 15, strength: 8, happiness: 10 }
            };
          } else if (rand < 0.7) {
            return {
              outcome: {
                en: 'Inside is a scroll containing forbidden mathematical proofs. Your mind expands!',
                ar: 'بالداخل مخطوطة تحتوي على براهين رياضية محرمة. عقلك يتسع وذكاؤك يزداد!',
                fr: 'À l\'intérieur se trouve un parchemin contenant des théories mathématiques interdites. Votre esprit s\'éveille !',
                es: 'Dentro hay un pergamino que contiene pruebas matemáticas prohibidas. ¡Tu mente se expande!',
                ja: '中には禁忌とされた数学の定理が書かれた巻物が入っていました。知性が拡大します！'
              },
              statChanges: { money: -40, intelligence: 12, mana: 4 }
            };
          } else {
            return {
              outcome: {
                en: 'It contains an angry, trapped fire sprite! It scorches your face before flying away.',
                ar: 'كانت تحتوي على جني ناري غاضب ومحبوس! لقد أحرق وجهك قبل أن يحلق فاراً في السماء.',
                fr: 'Elle contient un esprit de feu en colère et piégé ! Il vous brûle le visage avant de s\'envoler.',
                es: '¡Contiene un espíritu de fuego furioso atrapado! Te quema la cara antes de salir volando.',
                ja: '中には怒った炎の妖精が閉じ込められていました！妖精はあなたの顔を火傷させて飛び去っていきました。'
              },
              statChanges: { money: -40, health: -15, happiness: -5 }
            };
          }
        }
      },
      {
        label: {
          en: 'Decline and move away',
          ar: 'ارفض العرض وامشِ بعيداً',
          fr: 'Refuser et continuer votre chemin',
          es: 'Rechaza y aléjate',
          ja: '断って立ち去る'
        },
        effect: () => ({
          outcome: {
            en: 'The merchant nods slowly, whispers an ominous word, and rides away. You feel safe.',
            ar: 'أومأ التاجر برأسه ببطء، وهس بهمسة غامضة، ورحل بعيداً. تشعر بالأمان.',
            fr: 'Le marchand acquiesce lentement, murmure un mot de mauvais augure et s\'en va. Vous vous sentez en sécurité.',
            es: 'El comerciante asiente lentamente, susurra una palabra ominosa y se marcha. Te sientes a salvo.',
            ja: '商人はゆっくりと頷き、不吉な言葉を囁くと、去っていきました。安全を感じます。'
          },
          statChanges: { reputation: 2 }
        })
      }
    ]
  },

  // 6. Elder Events
  {
    id: 'memoirs',
    category: 'random',
    triggerCondition: (char) => {
      const age = char.alive ? (char.deathYear ? char.deathYear - char.birthYear : 0) : 0;
      return age >= 60;
    },
    text: {
      en: 'You look back on your long journey and decide it is time to write your memoirs to preserve your legacy.',
      ar: 'تتطلع إلى رحلتك الطويلة في الحياة وتقرر أن الوقت قد حان لكتابة مذكراتك للحفاظ على إرثك العائلي.',
      fr: 'Vous jetez un regard retrospectif sur votre long parcours et décidez qu\'il est temps d\'écrire vos mémoires pour préserver votre héritage.',
      es: 'Miras atrás en tu largo viaje y decides que es hora de escribir tus memorias para preservar tu legado.',
      ja: 'あなたはこれまでの長い道のりを振り返り、自身のレガシーを残すために回顧録を執筆する時期が来たと決意しました。'
    },
    choices: [
      {
        label: {
          en: 'Write an honest, humble account of your struggles',
          ar: 'اكتب رواية صادقة ومتواضعة عن نضالاتك وصعوباتك',
          fr: 'Écrire un récit honnête et humble de vos luttes',
          es: 'Escribe un relato honesto y humilde de tus luchas',
          ja: '苦難に満ちた歩みを、ありのまま誠実かつ謙虚に執筆する'
        },
        effect: () => ({
          outcome: {
            en: 'Local scholars praise your wisdom. Your family reads it with pride, passing it down the generations.',
            ar: 'أشاد العلماء المحليون بحكمتك البالغة. تقرأها عائلتك بفخر واعتزاز، متوارثة إياها جيلاً بعد جيل.',
            fr: 'Les érudits locaux saluent votre sagesse. Votre famille le lit avec fierté, le transmettant de génération en génération.',
            es: 'Los eruditos locales elogian tu sabiduría. Tu familia lo lee con orgullo y lo transmite de generación en generación.',
            ja: '地元の学者たちがあなたの知恵を称賛しました。家族は誇りを持ってそれを読み、世代を超えて受け継ぐでしょう。'
          },
          statChanges: { reputation: 8, happiness: 10, intelligence: 4 }
        })
      },
      {
        label: {
          en: 'Embellish your achievements to sound like an epic hero!',
          ar: 'بالغ وزين إنجازاتك لتبدو كبطل ملحمي أسطوري!',
          fr: 'Embellir vos accomplissements pour ressembler à un héros épique !',
          es: '¡Embellece tus logros para sonar como un héroe épico!',
          ja: '叙事詩の英雄のように聞こえるよう、業績を誇張して書く！'
        },
        effect: () => {
          const success = Math.random() < 0.55;
          if (success) {
            return {
              outcome: {
                en: 'The realm buys it! Bards write ballads about your fabricated dragon encounters. You become highly famous.',
                ar: 'صدق أهل المملكة ذلك! كتب الشعراء قصائد غنائية عن مواجهاتك المفتعلة مع التنانين. أصبحت مشهوراً جداً.',
                fr: 'Le royaume y croit ! Les bardes écrivent des ballades sur vos combats inventés contre des dragons. Vous devenez très célèbre.',
                es: '¡El reino se lo cree! Los bardos escriben baladas sobre tus encuentros ficticios con dragones. Te vuelves muy famoso.',
                ja: '王国中がそれを信じました！吟遊詩人たちは、あなたが作り上げたドラゴンとの遭遇譚についてバラードを作曲しました。大評判になります。'
              },
              statChanges: { fame: 20, reputation: 5, happiness: 12 }
            };
          } else {
            return {
              outcome: {
                en: 'An old rival publishes a pamphlet calling out your exaggerations. You become a laughingstock.',
                ar: 'نشر منافس قديم كراسة تفضح مبالغاتك وأكاذيبك. أصبحت أضحوكة ومثار سخري في المجالس العامة.',
                fr: 'Un vieux rival publie un pamphlet dénonçant vos exagérations. Vous devenez la risée de tous.',
                es: 'Un viejo rival publica un panfleto denunciando tus exageraciones. Te conviertes en el hazmerreír de todos.',
                ja: '古いライバルが、あなたの誇張を暴くパンフレットを出版しました。あなたは笑いものになってしまいました。'
              },
              statChanges: { fame: 5, reputation: -15, happiness: -8 }
            };
          }
        }
      }
    ]
  }
];

export function translateEvent(event: LocalizedGameEvent, lang: Language): GameEvent {
  return {
    id: event.id,
    text: event.text[lang] || event.text.en,
    category: event.category as any,
    triggerCondition: event.triggerCondition,
    choices: event.choices.map(c => ({
      label: c.label[lang] || c.label.en,
      effect: (char, world) => {
        const res = c.effect(char, world);
        return {
          outcome: res.outcome[lang] || res.outcome.en,
          statChanges: res.statChanges
        };
      }
    }))
  };
}

export function generateYearEvents(player: Character, numEvents: number, lang: Language = 'en'): GameEvent[] {
  // Compute player age
  const age = player.alive ? (player.birthYear ? (player.deathYear ? player.deathYear - player.birthYear : 2026) : 0) : 0; // wait, we have worldYear outside, but we can compute or guess
  
  // Track triggered events in player.triggeredEventIds
  const triggered = (player as any).triggeredEventIds || [];
  
  // Filter out already triggered events to prevent repetition
  let pool = LOCALIZED_EVENTS.filter(e => !triggered.includes(e.id));
  
  // If pool runs dry, clear the history to allow playing them again (diverse gameplay)
  if (pool.length === 0) {
    pool = LOCALIZED_EVENTS;
  }

  // Filter based on triggerCondition
  const validEvents = pool.filter(e => {
    if (e.triggerCondition) {
      try {
        return e.triggerCondition(player, null);
      } catch (err) {
        return false;
      }
    }
    return true;
  });

  // Shuffle list
  const shuffled = [...validEvents].sort(() => 0.5 - Math.random());
  
  // Slice and translate to the target language
  const chosen: GameEvent[] = [];
  for (let i = 0; i < Math.min(numEvents, shuffled.length); i++) {
    chosen.push(translateEvent(shuffled[i], lang));
  }
  
  return chosen;
}
