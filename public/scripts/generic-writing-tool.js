const tool = JSON.parse(document.getElementById("tool-data").textContent);

const state = {
  tone: "polite",
  length: "short",
};

const el = {
  incoming: document.getElementById("incoming"),
  incomingLabel: document.getElementById("incomingLabel"),
  purpose: document.getElementById("purpose"),
  relationship: document.getElementById("relationship"),
  detail: document.getElementById("detail"),
  detailLabel: document.getElementById("detailLabel"),
  output: document.getElementById("output"),
  toast: document.getElementById("toast"),
};

const categoryDefaults = {
  "断り方": { purpose: "decline", detail: "今回は対応が難しいため、失礼のない形で断りたい。" },
  "催促": { purpose: "remind", detail: "確認状況を知りたいので、返信をお願いしたい。" },
  "言い換え": { purpose: "rewrite", detail: "相手にきつく見えない、やわらかい表現にしたい。" },
  "謝罪": { purpose: "apology", detail: "迷惑をかけたことを謝り、次の対応を伝えたい。" },
  "お礼": { purpose: "thanks", detail: "対応してもらったことへの感謝と、次の対応を伝えたい。" },
  "チャット": { purpose: "reply", detail: "短く自然に返したい。" },
  "日程調整": { purpose: "request", detail: "候補日を伝えて、都合の良い日時を確認したい。" },
  "依頼": { purpose: "request", detail: "無理のない範囲で対応をお願いしたい。" },
  "連絡": { purpose: "reply", detail: "状況と次の対応を、簡潔に伝えたい。" },
  "返信": { purpose: "reply", detail: "問い合わせへの返信として、丁寧に対応したい。" },
  "報告": { purpose: "report", detail: "現在の状況、影響、次にやることを簡潔に報告したい。" },
  "メール": { purpose: "reply", detail: "用件が伝わるよう、丁寧なメール文にしたい。" },
};

const toolProfiles = {
  "invitation-decline": {
    purpose: "decline", relationship: "friend", includeSubject: false, useIncoming: false,
    incomingLabel: "誘われた内容", detailLabel: "断る理由・代わりの提案",
    incomingPlaceholder: "例：今週金曜の飲み会に誘われた", detailPlaceholder: "例：先約がある。次回は参加したい",
    templates: [
      ["飲み会を断る", "今週金曜の飲み会に誘ってもらいました。", "先約があるため今回は参加できません。次回はぜひ参加したいです。"],
      ["急な誘いを断る", "今日これから会おうと誘われました。", "今日は難しいですが、来週なら予定を合わせられます。"],
      ["日程が合わない", "休日のイベントに誘ってもらいました。", "その日は予定があります。誘ってくれてありがとうございます。"],
    ],
  },
  "sales-dm-decline": {
    purpose: "decline", relationship: "unknown", includeSubject: false, useIncoming: false,
    incomingLabel: "届いた営業メッセージの内容", detailLabel: "断りたい理由・今後の希望",
    incomingPlaceholder: "例：サービスのオンライン説明を提案された", detailPlaceholder: "例：現在は導入予定がない。今後の連絡も不要",
    templates: [
      ["営業提案を断る", "新しいサービスの案内と面談の提案をいただきました。", "現在は導入予定がないため、今回は見送ります。"],
      ["資料だけ受け取る", "サービス説明の打ち合わせを提案されました。", "今は打ち合わせが難しいため、資料のみ送ってほしいです。"],
      ["今後の連絡を断る", "継続的に営業の連絡が届いています。", "検討予定がないため、今後のご案内は不要です。"],
    ],
  },
  "reply-reminder": {
    purpose: "remind", relationship: "work", subject: "ご返信のお願い",
    incomingLabel: "返信を待っている内容", detailLabel: "希望する返信時期・補足",
    incomingPlaceholder: "例：先週送った日程確認メール", detailPlaceholder: "例：明日までに都合のよい日を教えてほしい",
    templates: [
      ["返信を確認する", "先週お送りした日程確認についてご連絡します。", "明日までに都合のよい日時を教えていただきたいです。"],
      ["社内で確認する", "申請内容について確認をお願いしています。", "次の作業に必要なため、本日中に返信をお願いしたいです。", "work"],
      ["やわらかく再連絡", "以前お送りした資料について確認状況を伺いたいです。", "急ぎではありません。今週中を目安に一度返信をいただきたいです。", "work", "soft"],
    ],
  },
  "client-reminder": {
    purpose: "remind", relationship: "client", subject: "ご確認状況について",
    incomingLabel: "取引先に確認したい内容", detailLabel: "期限・こちらの事情",
    incomingPlaceholder: "例：提出した見積書の確認状況", detailPlaceholder: "例：発注準備のため金曜までに回答がほしい",
    templates: [
      ["見積書の確認", "先日お送りした見積書について、確認状況を伺いたいです。", "準備の都合上、金曜までにご回答いただけると助かります。", "client"],
      ["原稿確認を催促", "確認をお願いしている原稿について再度ご連絡します。", "修正作業のため、明日午前中までにご意見をいただきたいです。", "client"],
      ["期限を決めず確認", "以前ご相談した件について、現在の状況を伺いたいです。", "行き違いでしたら申し訳ありません。ご都合のよいときに返信をお願いします。", "client", "soft"],
    ],
  },
  "boss-reminder": {
    purpose: "remind", relationship: "boss", subject: "ご確認のお願い",
    incomingLabel: "上司に確認してほしい内容", detailLabel: "必要な期限・理由・返してほしい内容",
    incomingPlaceholder: "例：昨日申請した見積書の承認状況", detailPlaceholder: "例：次の手続きのため、本日15時までに承認が必要。難しい場合は予定を知りたい",
    templates: [
      ["申請の承認を確認", "昨日申請した見積書の承認状況を伺いたいです。", "次の手続きに進むため、本日15時までに承認が必要です。難しい場合は、確認予定時刻を教えてほしいです。", "boss"],
      ["資料の確認をお願い", "昨日共有した企画書を確認してほしいです。", "明日午前の会議で使用します。修正の有無だけ、本日中に返信してほしいです。", "boss", "soft"],
      ["判断期限を相談", "価格案AとBのどちらで進めるか、判断をお願いしたいです。", "取引先へ本日17時に回答します。難しい場合は、回答時刻を調整します。", "boss", "polite", "medium"],
    ],
  },
  "harsh-to-soft": {
    purpose: "rewrite", relationship: "work", includeSubject: false,
    incomingLabel: "やわらかくしたい文章", detailLabel: "残したい要点・相手への配慮",
    incomingPlaceholder: "例：まだ終わっていないのですか。早くしてください", detailPlaceholder: "例：今日中に進捗だけ知りたい",
    templates: [
      ["強い催促", "まだ終わっていないのですか。早くしてください。", "今日中に進捗だけ確認したいです。"],
      ["きつい指摘", "説明が分かりにくいので、ちゃんと直してください。", "要点を整理して修正してほしいです。"],
      ["断定をやわらげる", "この方法では無理です。別の案にしてください。", "難しい理由を伝え、別案を相談したいです。"],
    ],
  },
  "casual-converter": {
    purpose: "rewrite", relationship: "friend", includeSubject: false,
    incomingLabel: "自然なタメ口にしたい文章", detailLabel: "雰囲気・補足",
    incomingPlaceholder: "例：ご都合のよい日時をお知らせください", detailPlaceholder: "例：親しい友達に送る。軽い雰囲気",
    templates: [
      ["日程を聞く", "ご都合のよい日時をお知らせいただけますでしょうか。", "親しい友達に、空いている日を聞きたいです。"],
      ["お礼を伝える", "先日はご対応いただき、誠にありがとうございました。", "友達に自然な感じでお礼を言いたいです。"],
      ["お願いする", "可能でしたら、こちらをご確認いただけますと幸いです。", "同僚にチャットで軽く確認をお願いしたいです。", "friend", "casual"],
    ],
  },
  "keigo-converter": {
    purpose: "rewrite", relationship: "client", includeSubject: false,
    incomingLabel: "敬語に直したい文章", detailLabel: "相手・期限・残したい内容",
    incomingPlaceholder: "例：資料を見て、明日までに返事してください", detailPlaceholder: "例：取引先へ送る。明日17時までに確認をお願いしたい",
    templates: [
      ["確認をお願い", "資料を見て、明日までに返事してください。", "取引先へ、明日17時までの確認をお願いしたい。", "client", "polite", "medium"],
      ["上司へ報告", "資料はできました。あとで送ります。", "上司へ、本日17時までに最終版を共有すると伝えたい。", "boss", "polite", "short"],
      ["催促をやわらかく", "まだ返事がないので、早く確認してください。", "取引先へ、行き違いに配慮しながら確認状況を聞きたい。", "client", "soft", "medium"],
    ],
  },
  "meeting-thanks": {
    purpose: "thanks", relationship: "client", subject: "本日のお打ち合わせのお礼",
    incomingLabel: "打ち合わせの内容", detailLabel: "特に感謝したいこと・次の対応",
    incomingPlaceholder: "例：新商品の導入について打ち合わせした", detailPlaceholder: "例：詳しい説明へのお礼。来週までに資料を送る",
    templates: [
      ["取引先へお礼", "本日は新商品の導入についてお打ち合わせいただきました。", "詳しくご説明いただき、ありがとうございました。来週までに検討結果をご連絡します。", "client"],
      ["商談後のお礼", "本日はサービスのご提案の時間をいただきました。", "課題に合わせてご提案いただき、ありがとうございました。社内で検討のうえ、改めてご連絡します。", "client"],
      ["社内会議のお礼", "本日は企画会議に参加してもらいました。", "多くの意見をいただき、ありがとうございました。修正版は明日共有します。", "work"],
    ],
  },
  "interview-thanks": {
    purpose: "thanks", relationship: "unknown", subject: "面接のお礼",
    incomingLabel: "面接・面談の内容", detailLabel: "印象に残ったこと・伝えたい意欲",
    incomingPlaceholder: "例：本日、一次面接を受けた", detailPlaceholder: "例：仕事内容の説明へのお礼。入社意欲が高まった",
    templates: [
      ["面接後のお礼", "本日、一次面接の機会をいただきました。", "仕事内容を詳しくご説明いただき、ありがとうございました。お話を伺い、志望意欲がさらに高まりました。", "unknown"],
      ["カジュアル面談", "本日、オンライン面談で事業について伺いました。", "質問へ率直にお答えいただき、ありがとうございました。", "unknown", "soft"],
      ["最終面接後", "本日、最終面接のお時間をいただきました。", "これまで選考の機会をいただき、ありがとうございます。改めて入社を希望しております。", "unknown", "polite", "long"],
    ],
  },
  "slack-reply": {
    purpose: "reply", relationship: "work", includeSubject: false, useIncoming: false,
    incomingLabel: "届いたSlackメッセージ", detailLabel: "返信で伝えたいこと",
    incomingPlaceholder: "例：今日中に資料を確認できますか？", detailPlaceholder: "例：15時までに確認して返信する",
    templates: [
      ["確認依頼へ返信", "今日中に資料を確認できますか？", "15時までに確認して返信します。", "work", "casual"],
      ["作業依頼へ返信", "明日の会議までに数字を更新してほしいです。", "承知しました。本日中に更新します。", "work", "casual"],
      ["すぐ対応できない", "急ぎで確認してほしいと連絡がありました。", "現在は別作業中のため、17時ごろに確認します。", "work", "soft"],
    ],
  },
  "teams-reply": {
    purpose: "reply", relationship: "work", includeSubject: false, useIncoming: false,
    incomingLabel: "届いたTeamsメッセージ", detailLabel: "返信で伝えたいこと",
    incomingPlaceholder: "例：明日の会議に参加できますか？", detailPlaceholder: "例：参加できる。資料も事前に確認する",
    templates: [
      ["会議参加を返信", "明日の会議に参加できますか？", "参加できます。共有された資料も事前に確認します。", "work", "casual"],
      ["確認完了を返信", "資料を確認してコメントしてほしいです。", "確認が完了し、2点コメントを入れました。", "work"],
      ["対応時刻を伝える", "この件を今日中に対応できますか？", "16時ごろから着手し、18時までに結果を共有します。", "work", "soft"],
    ],
  },
  "dm-reply": {
    purpose: "reply", relationship: "unknown", includeSubject: false, useIncoming: false,
    incomingLabel: "届いたDM", detailLabel: "返信で伝えたいこと",
    incomingPlaceholder: "例：商品について詳しく教えてください", detailPlaceholder: "例：問い合わせへのお礼。詳細ページを案内する",
    templates: [
      ["問い合わせ返信", "商品について詳しく教えてください。", "お問い合わせありがとうございます。詳しい内容は商品詳細ページをご確認ください。", "unknown", "soft"],
      ["コラボ依頼へ返信", "SNSでのコラボ企画を提案されました。", "内容を確認したいので、条件と希望日を聞きたいです。", "unknown"],
      ["返信を保留する", "すぐに回答が必要な質問を受けました。", "確認が必要なため、明日までお時間をいただきたいです。", "unknown", "soft"],
    ],
  },
  "schedule-adjust": {
    purpose: "request", relationship: "work", subject: "日程調整のお願い",
    incomingLabel: "調整したい予定", detailLabel: "候補日時・所要時間・条件",
    incomingPlaceholder: "例：来週、30分の打ち合わせを設定したい", detailPlaceholder: "例：7月15日10時、16日14時、17日16時",
    templates: [
      ["候補日を出す", "来週、30分ほどお打ち合わせのお時間をいただけますでしょうか。", "候補は7月15日10時、16日14時、17日16時です。ご都合のよい日時をお知らせください。"],
      ["日程変更をお願い", "決まっている打ち合わせの日程変更をお願いできますでしょうか。", "7月15日から、7月17日または18日への変更を希望しています。"],
      ["再調整する", "以前出した候補日では日程が合いませんでした。", "来週後半で、相手の都合のよい時間を2つほど教えてほしいです。", "client", "soft"],
    ],
  },
  "meeting-request": {
    purpose: "request", relationship: "client", subject: "お打ち合わせのお願い",
    incomingLabel: "相談したい内容", detailLabel: "候補日時・所要時間・方法",
    incomingPlaceholder: "例：新しい企画について相談したい", detailPlaceholder: "例：オンラインで30分。候補日は7月15日と16日",
    templates: [
      ["取引先へ依頼", "新しい企画について一度ご相談したいです。", "オンラインで30分を予定しています。候補日は7月15日と16日です。", "client"],
      ["社内で相談", "進行中の案件について相談したいです。", "今週中に30分ほど、空いている時間を教えてほしいです。", "work", "soft"],
      ["初めての相手", "サービスについて説明の機会をいただきたいです。", "オンラインで20分ほどを希望しています。都合のよい日時を伺いたいです。", "unknown", "polite", "long"],
    ],
  },
  "absence-message": {
    purpose: "report", relationship: "boss", subject: "欠席のご連絡",
    incomingLabel: "欠席する予定・理由", detailLabel: "代わりの対応・確認事項",
    incomingPlaceholder: "例：本日15時の定例会議を欠席する", detailPlaceholder: "例：別件対応のため。議事録を後で確認する",
    templates: [
      ["会議を欠席", "本日15時の定例会議を欠席します。", "別件対応のためです。終了後に議事録を確認します。", "boss"],
      ["予定を欠席", "明日の社内研修に参加できません。", "体調不良のためです。必要な資料を後日確認します。", "boss"],
      ["直前に連絡", "本日予定していた打ち合わせを欠席します。", "直前のご連絡となり、申し訳ございません。改めて日程調整をお願いできますでしょうか。", "client", "polite"],
    ],
  },
  "feedback-softener": {
    purpose: "rewrite", relationship: "work", includeSubject: false,
    incomingLabel: "やわらかくしたい指摘", detailLabel: "直してほしい点・理由",
    incomingPlaceholder: "例：この資料は分かりにくいので直してください", detailPlaceholder: "例：結論を先にして、数字の根拠を追加してほしい",
    templates: [
      ["資料の修正", "この資料は分かりにくいので直してください。", "結論を先にして、数字の根拠を追加してほしいです。"],
      ["ミスを伝える", "同じ入力ミスが何度もあります。注意してください。", "今後の行き違いを防ぐため、確認手順を一緒に見直したいです。", "work", "soft"],
      ["改善を提案", "このやり方は効率が悪いです。変えてください。", "作業時間を減らすため、別の方法を一緒に検討したいです。", "work", "soft"],
    ],
  },
  "complaint-reply": {
    purpose: "apology", relationship: "customer", subject: "お問い合わせへのお詫びとご案内", useIncoming: false,
    incomingLabel: "届いたクレーム・不満", detailLabel: "確認状況・これからの対応",
    incomingPlaceholder: "例：届いた商品に傷があった", detailPlaceholder: "例：写真を確認後、交換品を手配する",
    templates: [
      ["商品不良", "届いた商品に傷があったと連絡をいただきました。", "ご不快な思いをおかけし、申し訳ございません。写真を確認後、交換品を手配します。", "customer"],
      ["対応の遅れ", "問い合わせへの返信が遅いとご指摘をいただきました。", "返信が遅くなり、申し訳ございません。本日中に担当者からご連絡します。", "customer"],
      ["事実確認中", "サービス内容が説明と違うと連絡がありました。", "ご迷惑をおかけし、申し訳ございません。現在確認中のため、明日までに回答します。", "customer", "polite", "long"],
    ],
  },
  "review-reply": {
    purpose: "reply", relationship: "customer", includeSubject: false, useIncoming: false,
    incomingLabel: "投稿された口コミ", detailLabel: "返信で伝えたいこと",
    incomingPlaceholder: "例：スタッフが親切で、また利用したい", detailPlaceholder: "例：来店へのお礼。次回も待っている",
    templates: [
      ["良い口コミ", "スタッフが親切で、また利用したいと投稿いただきました。", "ご来店と温かい口コミをありがとうございます。次回のご来店もお待ちしております。", "customer", "soft"],
      ["低評価へ返信", "待ち時間が長かったという口コミをいただきました。", "長時間お待たせし、申し訳ございません。案内方法を見直して改善します。", "customer"],
      ["内容を確認する", "説明と実際のサービスが違ったという口コミです。", "ご不快な思いをおかけし、申し訳ございません。詳しい状況を確認させてください。", "customer", "polite"],
    ],
  },
  "customer-support-reply": {
    purpose: "reply", relationship: "customer", subject: "お問い合わせへのご回答", useIncoming: false,
    incomingLabel: "お客様からの問い合わせ", detailLabel: "回答・確認事項・次の対応",
    incomingPlaceholder: "例：注文後に配送先を変更できますか？", detailPlaceholder: "例：発送前なら変更可能。注文番号を確認したい",
    templates: [
      ["質問へ回答", "注文後に配送先を変更できますか？と問い合わせがありました。", "発送前なら変更できます。注文番号を返信してほしいです。", "customer"],
      ["確認に時間が必要", "請求金額について問い合わせがありました。", "現在担当部署で確認中です。明日17時までに回答します。", "customer"],
      ["対応完了を連絡", "ログインできないという問い合わせに対応しました。", "設定を修正したので、再度ログインを試してほしいです。", "customer", "soft"],
    ],
  },
  "deadline-extension-request": {
    purpose: "request", relationship: "client", subject: "提出期限延長のお願い",
    incomingLabel: "延長したい期限・対象", detailLabel: "理由・希望する新期限・対応",
    incomingPlaceholder: "例：7月15日提出予定の資料", detailPlaceholder: "例：確認に時間が必要。7月17日まで延長したい",
    templates: [
      ["提出期限を延長", "7月15日提出予定の資料について相談があります。", "確認に時間が必要なため、7月17日まで延長をお願いしたいです。", "client"],
      ["社内の締切を相談", "本日中の集計作業が完了しない見込みです。", "追加確認が必要なため、明日午前中まで待ってほしいです。", "boss"],
      ["一部を先に提出", "全体の提出が期限に間に合わない見込みです。", "完成部分を本日送り、残りを明日17時までに提出したいです。", "client", "polite", "long"],
    ],
  },
  "payment-reminder": {
    purpose: "remind", relationship: "client", subject: "ご入金状況のご確認",
    incomingLabel: "請求内容・支払期限", detailLabel: "確認したいこと・再案内",
    incomingPlaceholder: "例：6月分請求書、支払期限7月10日", detailPlaceholder: "例：入金が確認できていない。行き違いなら申し訳ない",
    templates: [
      ["入金状況を確認", "6月分請求書のお支払いについて確認したいです。", "支払期限は7月10日で、現在入金を確認できていません。行き違いでしたら申し訳ありません。", "client"],
      ["請求書を再送", "先月お送りした請求書についてご連絡します。", "念のため請求書を再添付し、支払予定日を確認したいです。", "client", "soft"],
      ["社内の精算確認", "立替経費の精算状況を確認したいです。", "申請日は7月1日です。不備があれば教えてほしいです。", "work", "soft"],
    ],
  },
  "task-request": {
    purpose: "request", relationship: "work", subject: "作業のお願い",
    incomingLabel: "お願いしたい作業", detailLabel: "期限・目的・参考情報",
    incomingPlaceholder: "例：資料の数字を確認してほしい", detailPlaceholder: "例：明日12時まで。会議で使うため",
    templates: [
      ["作業をお願い", "資料の数字を確認してほしいです。", "明日12時までを希望します。午後の会議で使用するためです。", "work"],
      ["急ぎでお願い", "本日中に見積書の内容を確認してほしいです。", "急なお願いとなり、申し訳ありません。難しい場合はご相談ください。", "work", "soft"],
      ["取引先へ依頼", "掲載内容の最終確認をお願いしたいです。", "7月15日までに、修正の有無を返信してほしいです。", "client", "polite"],
    ],
  },
  "status-report": {
    purpose: "report", relationship: "boss", subject: "進捗状況のご報告",
    incomingLabel: "現在の進捗・完了したこと", detailLabel: "課題・次の対応・完了予定",
    incomingPlaceholder: "例：資料作成は8割完了", detailPlaceholder: "例：数字の確認待ち。明日15時に完成予定",
    templates: [
      ["順調な進捗", "資料作成は8割まで完了しています。", "残りは数字の確認です。明日15時に完成予定です。", "boss"],
      ["遅れを報告", "予定より作業が半日遅れています。", "追加修正が発生したためです。明日午前中に完了し、11時に再報告します。", "boss"],
      ["判断を依頼", "A案とB案の比較まで完了しました。", "費用を優先するか納期を優先するか、方針を確認したいです。", "boss", "polite"],
    ],
  },
  "health-absence-message": {
    purpose: "report", relationship: "boss", subject: "本日の欠勤について",
    incomingLabel: "体調・勤務の状況", detailLabel: "引き継ぎ・次の連絡予定",
    incomingPlaceholder: "例：発熱のため本日は休みたい", detailPlaceholder: "例：午前の会議は欠席。急ぎの案件は同僚へ共有済み",
    templates: [
      ["当日休む", "発熱があるため、本日は休ませていただきたいです。", "午前の会議は欠席します。急ぎの案件は同僚へ共有済みです。", "boss"],
      ["午前休を相談", "体調がすぐれないため、午前中は休みたいです。", "午後の勤務については11時までに改めて連絡します。", "boss"],
      ["在宅へ変更", "体調不良のため、出社が難しい状況です。", "業務は可能なので、在宅勤務へ変更できるか相談したいです。", "boss", "soft"],
    ],
  },
  "late-arrival-message": {
    purpose: "report", relationship: "boss", subject: "到着遅れのご連絡",
    incomingLabel: "遅れる理由・予定", detailLabel: "到着見込み・必要な対応",
    incomingPlaceholder: "例：電車遅延で出社が遅れる", detailPlaceholder: "例：10時15分到着予定。朝会はオンライン参加",
    templates: [
      ["電車遅延", "電車遅延のため、出社が遅れます。", "10時15分ごろ到着予定です。朝会は移動中のため欠席します。", "boss"],
      ["待ち合わせに遅れる", "前の予定が長引き、到着が遅れます。", "15分ほど遅れる見込みです。先に始めていてほしいです。", "work", "soft"],
      ["取引先へ連絡", "交通事情により、訪問時刻に遅れる可能性があります。", "到着は14時15分ごろです。ご迷惑をおかけすることを謝りたいです。", "client", "polite"],
    ],
  },
  "paid-leave-request": {
    purpose: "request", relationship: "boss", subject: "休暇取得のご相談",
    incomingLabel: "希望する休暇日", detailLabel: "業務調整・引き継ぎ状況",
    incomingPlaceholder: "例：7月22日に有給休暇を取りたい", detailPlaceholder: "例：担当業務は前日までに完了。緊急連絡は確認できる",
    templates: [
      ["有給を申請", "7月22日に有給休暇を取得したいです。", "担当業務は前日までに完了し、必要事項をチームへ共有します。", "boss"],
      ["連休を相談", "8月12日から14日まで休暇を相談したいです。", "進行中の案件は8日までに整理し、同僚へ引き継ぐ予定です。", "boss", "polite"],
      ["急な休み", "家庭の事情により、明日休暇をいただきたいです。", "急なご相談となり、申し訳ございません。今日中に必要な引き継ぎを行います。", "boss", "soft"],
    ],
  },
  "document-send-mail": {
    purpose: "reply", relationship: "client", subject: "資料送付のご連絡",
    incomingLabel: "送る資料・ファイル", detailLabel: "確認事項・期限・補足",
    incomingPlaceholder: "例：打ち合わせで依頼された提案資料", detailPlaceholder: "例：7月15日までに確認してほしい。パスワードは別送",
    templates: [
      ["資料を送付", "先日の打ち合わせで依頼された提案資料を送ります。", "7月15日までに内容を確認してほしいです。", "client"],
      ["修正版を送付", "ご指摘いただいた箇所を修正した資料を送ります。", "2ページ目と5ページ目を更新しました。再度確認をお願いしたいです。", "client"],
      ["ファイルを再送", "先ほど送ったファイルに不備がありました。", "正しいファイルを再送します。先ほどの添付は破棄してほしいです。", "client", "polite"],
    ],
  },
  "confirmation-request": {
    purpose: "request", relationship: "work", subject: "内容確認のお願い",
    incomingLabel: "確認してほしい内容", detailLabel: "確認期限・見るポイント",
    incomingPlaceholder: "例：添付した企画書の内容", detailPlaceholder: "例：金曜までに、金額とスケジュールを確認してほしい",
    templates: [
      ["資料を確認", "添付した企画書の内容を確認してほしいです。", "金曜までに、金額とスケジュールに問題がないか見てほしいです。", "work"],
      ["取引先へ確認", "先日共有した原稿の最終確認をお願いしたいです。", "7月15日までに、修正の有無を返信してほしいです。", "client"],
      ["上司へ判断を依頼", "進行方法についてA案とB案をまとめました。", "明日の会議までに、どちらで進めるか確認したいです。", "boss", "polite"],
    ],
  },
  "estimate-request": {
    purpose: "request", relationship: "client", subject: "お見積もりのお願い",
    incomingLabel: "見積もりを依頼する内容", detailLabel: "数量・希望納期・回答期限",
    incomingPlaceholder: "例：Webサイト改修の費用", detailPlaceholder: "例：5ページ。9月末納品。7月20日までに見積希望",
    templates: [
      ["制作費を確認", "Webサイト5ページの改修費用を確認したいです。", "9月末納品を希望しています。7月20日までに見積もりをいただきたいです。", "client"],
      ["商品をまとめて発注", "商品100個を発注する場合の見積もりをお願いしたいです。", "送料と納期を含めて回答してほしいです。", "client"],
      ["概算を聞く", "新しいシステム導入の概算費用を知りたいです。", "正式な仕様は調整中です。まず費用の目安と期間を伺いたいです。", "unknown", "soft"],
    ],
  },
  "handover-note": {
    purpose: "report", relationship: "work", subject: "引き継ぎ事項",
    incomingLabel: "現在の状況・完了したこと", detailLabel: "次にやること・期限・注意点",
    incomingPlaceholder: "例：顧客Aへの見積書は作成済み", detailPlaceholder: "例：明日午前中に上司確認後、顧客へ送付",
    templates: [
      ["案件を引き継ぐ", "顧客Aへの見積書は作成済みです。", "明日午前中に上司確認後、顧客へ送付してください。金額は最終確認が必要です。", "work"],
      ["休暇前の共有", "進行中の問い合わせ3件の状況を共有します。", "1件は回答待ち、2件は対応済みです。緊急時は担当Bさんへお願いします。", "work"],
      ["退職時の引き継ぎ", "定例作業と担当案件を引き継ぎます。", "手順書は共有フォルダにあります。次回締切は7月31日です。", "work", "polite", "long"],
    ],
  },
  "trouble-report": {
    purpose: "report", relationship: "boss", subject: "問題発生のご報告",
    incomingLabel: "起きた問題・発生時刻", detailLabel: "影響・現在の対応・次の報告",
    incomingPlaceholder: "例：10時ごろ、注文画面でエラーが発生", detailPlaceholder: "例：一部ユーザーが注文不可。担当が調査中。12時に再報告",
    templates: [
      ["システム不具合", "10時ごろ、注文画面でエラーが発生しました。", "一部ユーザーが注文できない状況です。担当が調査中で、12時に再報告します。", "boss"],
      ["作業ミスを報告", "送付した資料に古い数字が含まれていました。", "取引先へ訂正版を送る準備中です。原因を確認し、再発防止も報告します。", "boss"],
      ["納期への影響", "外部サービスの停止により作業が進められません。", "本日の納品が1日遅れる可能性があります。復旧状況を15時に再報告します。", "boss", "polite", "long"],
    ],
  },
};

const profile = toolProfiles[tool.id] || null;

const relationshipLabels = {
  work: "仕事相手",
  boss: "上司",
  client: "取引先",
  customer: "お客様",
  friend: "友達",
  unknown: "まだ関係が浅い相手",
};

function showToast(message) {
  el.toast.textContent = message;
  el.toast.classList.add("show");
  setTimeout(() => el.toast.classList.remove("show"), 1700);
}

function cleanText(value) {
  return value.replace(/\s+/g, " ").trim();
}

function defaultSubject() {
  if (profile?.subject) return profile.subject;
  if (tool.id.includes("health")) return "本日の勤務について";
  if (tool.id.includes("late-arrival")) return "到着遅れのご連絡";
  if (tool.id.includes("paid-leave")) return "休暇取得のご相談";
  if (tool.id.includes("document-send")) return "資料送付のご連絡";
  if (tool.id.includes("estimate")) return "お見積もりのお願い";
  if (tool.id.includes("handover")) return "引き継ぎ事項";
  if (tool.id.includes("trouble")) return "状況のご報告";
  if (tool.category === "催促") return "ご確認のお願い";
  if (tool.category === "お礼") return "お礼";
  if (tool.category === "謝罪") return "お詫び";
  if (tool.category === "依頼") return "お願い";
  if (tool.category === "報告") return "進捗のご報告";
  if (tool.category === "日程調整") return "日程調整のお願い";
  return tool.title.replace("メーカー", "").replace("ツール", "");
}

function isChatLike() {
  if (profile?.includeSubject === false) return true;
  return ["チャット", "断り方", "言い換え", "連絡"].includes(tool.category) && el.relationship.value === "friend";
}

function opener(purpose) {
  if (tool.id === "absence-message" && purpose === "report") return "";
  if (tool.id === "health-absence-message" && purpose === "report") return "";
  if (tool.id === "late-arrival-message" && purpose === "report") return "";
  if (tool.id === "dm-reply" && purpose === "reply") return "";
  if (tool.id === "boss-reminder" && purpose === "remind") return "お忙しいところ恐れ入ります。";
  if (tool.id === "sales-dm-decline" && purpose === "decline") {
    return "ご提案いただきありがとうございます。";
  }
  const friend = el.relationship.value === "friend";
  const casual = state.tone === "casual" || friend;
  if (casual) {
    return {
      reply: "連絡ありがとう。",
      decline: "誘ってくれてありがとう。",
      request: "ちょっとお願いがあります。",
      remind: "念のため確認させてください。",
      thanks: "対応してくれてありがとう。",
      apology: "連絡が遅くなってごめんなさい。",
      report: "今の状況を共有します。",
      rewrite: "",
    }[purpose];
  }
  return {
    reply: "ご連絡いただきありがとうございます。",
    decline: "お声がけいただきありがとうございます。",
    request: "お忙しいところ恐れ入ります。",
    remind: "お忙しいところ恐れ入ります。念のため確認させてください。",
    thanks: "このたびはご対応いただき、ありがとうございます。",
    apology: "このたびはご迷惑をおかけし、申し訳ございません。",
    report: "現在の状況についてご報告いたします。",
    rewrite: "",
  }[purpose];
}

function closing() {
  if (tool.id === "sales-dm-decline") return "";
  const friend = el.relationship.value === "friend";
  if (friend || state.tone === "casual") {
    if (tool.id === "absence-message" && el.purpose.value === "report") return "";
    if (state.length === "short") return "";
    return "また確認して連絡します。";
  }
  if (state.length === "short") return "よろしくお願いいたします。";
  if (state.length === "medium") return "お手数をおかけしますが、よろしくお願いいたします。";
  return "お忙しいところ恐れ入りますが、何卒よろしくお願い申し上げます。";
}

function soften(text) {
  let result = text;
  if (state.tone === "soft") {
    result = result
      .replaceAll("対応が難しいです", "対応が少し難しい状況です")
      .replaceAll("確認してください", "ご確認いただけますと幸いです")
      .replaceAll("お願いします", "お願いいたします")
      .replaceAll("できません", "難しい状況です");
  }
  if (state.tone === "casual" || el.relationship.value === "friend") {
    result = result
      .replaceAll("ご連絡いただきありがとうございます。", "連絡ありがとう。")
      .replaceAll("申し訳ございません", "ごめんなさい")
      .replaceAll("恐れ入ります。", "")
      .replaceAll("よろしくお願いいたします。", "よろしくお願いします。");
  }
  return result.replace(/\n{3,}/g, "\n\n").trim();
}

function rewriteCasual(base) {
  return cleanText(base)
    .replaceAll("お疲れさまです。", "お疲れさま！")
    .replaceAll("ご連絡いただき、誠にありがとうございます", "連絡してくれて、本当にありがとう")
    .replaceAll("ご連絡いただきありがとうございます", "連絡してくれてありがとう")
    .replaceAll("ご対応いただき、誠にありがとうございました", "対応してくれて、本当にありがとう")
    .replaceAll("ご対応いただきありがとうございました", "対応してくれてありがとう")
    .replaceAll("本日はありがとうございました", "今日はありがとう")
    .replaceAll("ありがとうございました", "ありがとう")
    .replaceAll("ご都合のよい", "都合のいい")
    .replaceAll("ご都合が悪い場合は", "都合が悪かったら")
    .replaceAll("ご確認のうえ", "確認して")
    .replaceAll("ご確認いただいたうえで", "確認して")
    .replaceAll("ご確認いただき、", "確認して、")
    .replaceAll("ご確認いただき,", "確認して、")
    .replaceAll("ご返信くださいますようお願いいたします", "返事してもらえると助かる！")
    .replaceAll("ご返信いただきますようお願いいたします", "返事してもらえると助かる！")
    .replaceAll("お伺いしてもよろしいでしょうか", "行ってもいい？")
    .replaceAll("伺ってもよろしいでしょうか", "行ってもいい？")
    .replaceAll("お越しいただけますでしょうか", "来てもらえる？")
    .replaceAll("お越しいただけますか", "来てもらえる？")
    .replaceAll("お越しいいただけますと幸いです", "来てもらえると助かる！")
    .replaceAll("お送りしてもよろしいでしょうか", "送ってもいい？")
    .replaceAll("参加してもよろしいでしょうか", "参加してもいい？")
    .replaceAll("ご参加いただけますでしょうか", "参加できる？")
    .replaceAll("お知らせいただけますでしょうか", "教えてもらえる？")
    .replaceAll("ご検討いただけますでしょうか", "検討してもらえる？")
    .replaceAll("ご確認いただけますでしょうか", "確認してもらえる？")
    .replaceAll("ご返信いただけますでしょうか", "返事してもらえる？")
    .replaceAll("お送りいただけますでしょうか", "送ってもらえる？")
    .replaceAll("ご対応いただけますでしょうか", "対応してもらえる？")
    .replaceAll("ご協力いただけますでしょうか", "手伝ってもらえる？")
    .replaceAll("ご説明していただけますでしょうか", "説明してもらえる？")
    .replaceAll("ご案内していただけますでしょうか", "案内してもらえる？")
    .replaceAll("ご相談していただけますでしょうか", "相談してもらえる？")
    .replaceAll("ご都合はいかがでしょうか", "都合どう？")
    .replaceAll("ご参加いただけますか", "参加できる？")
    .replaceAll("お知らせいただけますか", "教えてもらえる？")
    .replaceAll("ご検討いただけますか", "検討してもらえる？")
    .replaceAll("ご確認いただけますか", "確認してもらえる？")
    .replaceAll("ご返信いただけますか", "返事してもらえる？")
    .replaceAll("お送りいただけますか", "送ってもらえる？")
    .replaceAll("ご対応いただけますか", "対応してもらえる？")
    .replaceAll("ご協力いただけますか", "手伝ってもらえる？")
    .replaceAll("ご説明していただけますか", "説明してもらえる？")
    .replaceAll("ご案内していただけますか", "案内してもらえる？")
    .replaceAll("ご相談していただけますか", "相談してもらえる？")
    .replaceAll("ご確認いただけますと幸いです", "確認してもらえると助かる！")
    .replaceAll("ご返信いただけますと幸いです", "返事してもらえると助かる！")
    .replaceAll("ご連絡いただけますと幸いです", "連絡してもらえると助かる！")
    .replaceAll("お知らせいただけますと幸いです", "教えてもらえると助かる！")
    .replaceAll("お待ちしております", "待ってるね")
    .replaceAll("よろしくお願いいたします", "よろしくね")
    .replace(/(.+?)していただけますでしょうか/g, "$1してもらえる？")
    .replace(/(.+?)していただけますか/g, "$1してもらえる？")
    .replace(/(.+?)していただけますと幸いです/g, "$1してもらえると助かる！")
    .replace(/(.+?)していただき[、,]?(?:誠に)?ありがとうございました/g, "$1してくれて、本当にありがとう")
    .replaceAll("ご確認ください", "確認してね")
    .replaceAll("お知らせください", "教えてね")
    .replaceAll("ご返信ください", "返事してね")
    .replaceAll("お願いいたします", "お願いします")
    .replaceAll("申し訳ございません", "ごめんなさい")
    .replaceAll("お忙しいところ、", "")
    .replaceAll("お忙しいところ", "")
    .replaceAll("恐れ入りますが、", "")
    .replaceAll("可能でしたら、", "できたら、")
    .replaceAll("誠に", "本当に")
    .replaceAll("？。", "？")
    .replaceAll("！。", "！")
    .replace(/([？！])\1+/g, "$1")
    .replace(/^\s+/, "");
}

function rewriteOriginal(incoming, detail) {
  const base = incoming || detail || "伝えたい内容を、相手に配慮した表現に整えたいです。";
  if (tool.id === "harsh-to-soft") {
    return rewriteHarshToSoft(incoming, detail);
  }
  if (tool.id === "casual-converter") {
    return rewriteCasual(base);
  }
  if (tool.id === "keigo-converter") {
    return cleanText(base)
      .replaceAll("まだ返事がないので、早く確認してください", "先日お送りした件について、現在のご確認状況をお伺いできますでしょうか")
      .replaceAll("資料を見て、明日までに返事してください", "資料をご確認のうえ、明日までにご返信いただけますでしょうか")
      .replaceAll("資料はできました。あとで送ります", "資料の作成が完了いたしました。最終確認後、改めてお送りいたします")
      .replaceAll("了解しました", "承知いたしました")
      .replaceAll("わかりました", "承知いたしました")
      .replaceAll("わかりません", "確認のうえ、改めてご連絡いたします")
      .replaceAll("できました", "完了いたしました")
      .replaceAll("あとで連絡します", "確認後、改めてご連絡いたします")
      .replaceAll("見てください", "ご確認いただけますでしょうか")
      .replaceAll("確認してください", "ご確認いただけますでしょうか")
      .replaceAll("返事してください", "ご返信いただけますでしょうか")
      .replaceAll("教えてください", "お知らせいただけますでしょうか")
      .replaceAll("送ってください", "お送りいただけますでしょうか")
      .replaceAll("やってください", "ご対応いただけますでしょうか")
      // Leave compound verbs such as 再確認して and 見送って intact.
      .replace(/(?<![\p{Script=Han}ご])ご?確認して(?=[。！？.!?]|$)/gu, "ご確認いただけますでしょうか")
      .replace(/(?<!\p{Script=Han})返事して(?=[。！？.!?]|$)/gu, "ご返信いただけますでしょうか")
      .replace(/(?<!\p{Script=Han})教えて(?=[。！？.!?]|$)/gu, "お知らせいただけますでしょうか")
      .replace(/(?<!\p{Script=Han})送って(?=[。！？.!?]|$)/gu, "お送りいただけますでしょうか")
      .replaceAll("早く", "可能でしたら早めに")
      .replaceAll("できません", "対応が難しい状況です")
      .replaceAll("無理です", "今回は難しい状況です")
      .replaceAll("ありがとう", "ありがとうございます")
      .replaceAll("すみません", "申し訳ございません")
      .replaceAll("あとで", "確認後")
      .replaceAll("？。", "？");
  }
  return cleanText(base)
    .replaceAll("早く", "可能でしたら早めに")
    .replaceAll("してください", "していただけますでしょうか")
    .replaceAll("できません", "対応が難しい状況です")
    .replaceAll("無理です", "今回は難しい状況です")
    .replaceAll("ちゃんと", "念のため")
    .replaceAll("なぜ", "差し支えなければ、理由を");
}

function extractRequestDeadline(text) {
  return text.match(
    /(今日中|本日中|明日中|今週中|来週中|午前中|午後中|(?:本日|今日|明日)?\d{1,2}時(?:\d{1,2}分)?(?:ごろ|頃)?まで)/,
  )?.[1];
}

function rewriteHarshToSoft(incoming, detail) {
  const source = cleanText(incoming);
  const request = cleanText(detail);

  if (/(確認していない|未確認)/.test(source) && /確認/.test(request)) {
    const deadline = extractRequestDeadline(request);
    const timing = deadline ? `${deadline}に` : "お手すきの際に";
    return `お忙しいところ恐れ入ります。現在の確認状況を、${timing}ご共有いただけますでしょうか。`;
  }

  if (/進捗/.test(request) || /まだ.+(終わ|でき).*(早く|急い)/.test(source)) {
    const deadline = extractRequestDeadline(request);
    const timing = deadline ? `${deadline}に` : "お手すきの際に";
    return `お忙しいところ恐れ入ります。現在の進捗状況を、${timing}ご共有いただけますでしょうか。`;
  }

  if (/分かりにく|わかりにく|ちゃんと.*直|修正/.test(`${source} ${request}`)) {
    const deadline = extractRequestDeadline(request);
    const deadlineRequest = deadline
      ? /修正版/.test(request)
        ? `可能でしたら、${deadline}に修正版をご共有いただけますでしょうか。`
        : `可能でしたら、${deadline}にご対応いただけますでしょうか。`
      : "";
    const changes = request
      .replace(/(?:修正|直)してほしい(?:です)?[。.]?$/, "ご修正いただけますでしょうか")
      .replace(/(?:修正|直)してください[。.]?$/, "ご修正いただけますでしょうか");
    if (changes && changes !== request) {
      return `内容をより分かりやすくするため、${changes.replace(/[。.]?$/, "。")}${deadline && !changes.includes(deadline) ? deadlineRequest : ""}`;
    }
    return `内容をより分かりやすくするため、要点を整理したうえでご修正いただけますでしょうか。${deadlineRequest}`;
  }

  if (/無理|難しい|別(?:の)?案/.test(`${source} ${request}`)) {
    return "この方法での対応は難しい状況です。恐れ入りますが、別の案をご相談させていただけますでしょうか。";
  }

  let rewritten = source || request || "伝えたい内容を、相手に配慮した表現に整えたいです。";
  rewritten = rewritten
    .replace(/まだ(.+?)(?:終わって|できて)いないのですか/g, "$1の現在の状況を確認させてください")
    .replace(/なぜ(.+?)ないのですか/g, "$1ない理由を差し支えない範囲で教えていただけますでしょうか")
    .replace(/どうして(.+?)ないのですか/g, "$1ない事情を差し支えない範囲で教えていただけますでしょうか")
    .replaceAll("早くしてください", "可能でしたら早めにご対応いただけますでしょうか")
    .replaceAll("急いでください", "可能でしたら早めにご対応いただけますでしょうか")
    .replaceAll("ちゃんと", "")
    .replaceAll("してください", "していただけますでしょうか")
    .replaceAll("無理です", "難しい状況です")
    .replaceAll("できません", "対応が難しい状況です")
    .replaceAll("？。", "？")
    .replace(/\s+/g, " ")
    .trim();

  if (request && request !== source && !rewritten.includes(request)) {
    let politeRequest = request
      .replace(/してほしい(?:です)?[。.]?$/, "していただけますでしょうか")
      .replace(/確認したい(?:です)?[。.]?$/, "確認させていただけますでしょうか")
      .replace(/(.+)を知りたい(?:です)?[。.]?$/, "$1をご共有いただけますでしょうか")
      .replace(/相談したい(?:です)?[。.]?$/, "ご相談させていただけますでしょうか");
    if (!/[。！？!?]$/.test(politeRequest)) politeRequest += "。";
    rewritten = `${rewritten}\n${politeRequest}`;
  }

  return rewritten;
}

function rewriteDetail(detail) {
  if (!detail || tool.id !== "keigo-converter") return "";

  let text = cleanText(detail)
    .replace(/^(取引先|上司|仕事相手|お客様|友達|まだ関係が浅い相手)(へ|に)[、,]?\s*/, "")
    .replace(/^送る相手は(取引先|上司|仕事相手|お客様|友達)です[。.]?\s*/, "")
    .replace(/(.+?)まで(?:の|に)確認をお願いしたい[。.]?$/, "$1までにご確認いただけますでしょうか")
    .replace(/(.+?)までに(.+?)を共有すると伝えたい[。.]?$/, "$1までに$2を共有いたします")
    .replace(/(.+?)までに確認して連絡すると伝えたい[。.]?$/, "$1までに確認のうえ、改めてご連絡いたします")
    .replace(/行き違いに配慮しながら確認状況を聞きたい[。.]?$/, "行き違いでしたら申し訳ございません。現在のご確認状況をお伺いできますでしょうか")
    .replace(/(.+)と伝えたい[。.]?$/, "$1")
    .trim();

  if (!text) return "";
  return splitSentences(text).map(politeSentence).join("\n");
}

function splitSentences(value) {
  return cleanText(value)
    .split(/[。！？!?]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function politeSentence(sentence) {
  let text = sentence.trim();
  text = text
    .replaceAll("返信してほしいです", "ご返信いただけますでしょうか")
    .replaceAll("確認してほしいです", "ご確認いただけますでしょうか")
    .replaceAll("送ってほしいです", "お送りいただけますでしょうか")
    .replaceAll("教えてほしいです", "教えていただけますでしょうか")
    .replaceAll("お願いしたいです", "お願いできますでしょうか")
    .replaceAll("待ってほしいです", "お待ちいただけますでしょうか")
    .replaceAll("してほしいです", "していただけますでしょうか")
    .replaceAll("してもらいたいです", "していただけますでしょうか")
    .replaceAll("返信してほしい", "ご返信いただけますでしょうか")
    .replaceAll("確認してほしい", "ご確認いただけますでしょうか")
    .replaceAll("送ってほしい", "お送りいただけますでしょうか")
    .replaceAll("してほしい", "していただけますでしょうか")
    .replaceAll("してもらいたい", "していただけますでしょうか")
    .replaceAll("教えてほしい", "教えていただけますでしょうか")
    .replaceAll("お願いしたい", "お願いできますでしょうか")
    .replaceAll("やってほしい", "ご対応いただけますでしょうか")
    .replaceAll("問題があれば", "問題がございましたら")
    .replaceAll("不明点があれば", "不明点がございましたら")
    .replaceAll("急がせすぎず、", "")
    .replaceAll("急がせず、", "");

  if (
    /(明日中|本日中|今日中|今週中|来週中|午前中|午後中)/.test(text)
    && !/いただけ|ください|でしょうか|幸いです/.test(text)
    && !/(いたします|します|しております|予定です|です|ます|ました|ません)$/.test(text)
  ) {
    text = `${text}ご確認いただけますでしょうか`;
  }

  if (!/[。！？!?]$/.test(text)) text += "。";
  return text;
}

function humanizeCore(source, purpose) {
  const sentences = splitSentences(source);
  if (!sentences.length) return "";

  if (state.tone === "casual" || el.relationship.value === "friend") {
    return sentences.map((sentence) => /[。！？!?]$/.test(sentence) ? sentence : `${sentence}。`);
  }

  if (purpose === "request") {
    const result = sentences.map(politeSentence);
    if (!result.some((line) => /幸いです|お願いいたします|でしょうか|ください/.test(line))) {
      result.push("ご都合のよいタイミングでご対応いただけますと幸いです。");
    }
    return result;
  }

  if (purpose === "remind") {
    return sentences.map((sentence) => {
      const text = politeSentence(sentence);
      return text.includes("確認") ? text : `念のため、${text}`;
    });
  }

  if (purpose === "apology") {
    return sentences.map((sentence) => {
      const text = politeSentence(sentence);
      return text.includes("申し訳") || text.includes("お詫び") ? text : `${text.replace(/。$/, "")}。申し訳ございません。`;
    });
  }

  if (purpose === "report") {
    return sentences.map((sentence) => politeSentence(sentence));
  }

  return sentences.map(politeSentence);
}

function absenceBodyLines(incoming, detail) {
  const casual = state.tone === "casual" || el.relationship.value === "friend";
  const lines = [];

  if (incoming) {
    let absence = cleanText(incoming)
      .replace(/について[、,]?\s*/, "は、")
      .replace(/を欠席(?:する|します|したい(?:です)?)/, casual ? "を欠席します" : "を欠席いたします")
      .replace(/に参加でき(?:ない|ません)/, casual ? "には参加できません" : "には参加できないため、欠席いたします")
      .replace(/参加を見送(?:る|ります)/, casual ? "参加を見送ります" : "参加を見送らせていただきます");
    if (!/[。！？!?]$/.test(absence)) absence += "。";
    lines.push(absence);
  }

  splitSentences(detail).forEach((sentence) => {
    let follow = sentence;
    if (/ため$/.test(follow)) {
      follow = `${follow}です`;
    } else if (/議事録.*(?:後で|あとで).*確認(?:する|します)$/.test(follow)) {
      follow = casual ? "終了後に議事録を確認します" : "終了後に議事録を確認いたします";
    } else if (/(?:後で|あとで).*議事録.*確認(?:する|します)$/.test(follow)) {
      follow = casual ? "終了後に議事録を確認します" : "終了後に議事録を確認いたします";
    } else if (/資料.*確認(?:する|します)$/.test(follow)) {
      follow = follow.replace(/確認(?:する|します)$/, casual ? "確認します" : "確認いたします");
    } else if (/代理.*出席(?:する|します)$/.test(follow)) {
      follow = follow.replace(/出席(?:する|します)$/, casual ? "出席します" : "出席いたします");
    } else if (/再調整(?:を)?(?:お願い)?したい(?:です)?$/.test(follow)) {
      follow = follow.replace(
        /再調整(?:を)?(?:お願い)?したい(?:です)?$/,
        casual ? "再調整をお願いできますか" : "再調整をお願いできますでしょうか"
      );
    } else if (!casual) {
      follow = follow
        .replace(/確認(?:する|します)$/, "確認いたします")
        .replace(/共有(?:する|します)$/, "共有いたします")
        .replace(/対応(?:する|します)$/, "対応いたします");
    }
    if (!/[。！？!?]$/.test(follow)) follow += "。";
    lines.push(follow);
  });

  if (!lines.length) {
    lines.push(casual ? "予定を欠席します。" : "予定を欠席いたします。");
  }
  return lines;
}

function lateArrivalBodyLines(incoming, detail) {
  const casual = state.tone === "casual" || el.relationship.value === "friend";
  const source = [incoming, detail].filter(Boolean).join("。 ");
  const lines = [incoming, detail]
    .flatMap(splitSentences)
    .map((sentence) => {
      let text = sentence
        .replace(
          /先に始めていてほしい(?:です)?$/,
          casual ? "先に始めていてください" : "恐れ入りますが、先に始めていただけますでしょうか"
        )
        .replace(
          /ご迷惑をおかけすることを謝りたい(?:です)?$/,
          casual ? "ご迷惑をおかけして申し訳ありません" : "ご迷惑をおかけし、申し訳ございません"
        );
      if (!/[。！？!?]$/.test(text)) text += "。";
      return text;
    });

  const arrivalUnknown = /(到着|到着時刻|到着時間|到着見込み).*(未定|分からない|わからない|分かりません|わかりません)|現在確認中/.test(source);
  const sourceSentences = splitSentences(source);
  const hasArrivalEstimate = sourceSentences.some((sentence) =>
    /(?:到着|着く).{0,12}(?:\d{1,2}時(?:\d{1,2}分)?|午前|午後|正午)|(?:\d{1,2}時(?:\d{1,2}分)?|午前|午後|正午).{0,12}(?:到着|着く)|\d+分(?:ほど)?遅れる(?:見込み|予定)/.test(sentence)
  );
  const hasFollowUp = sourceSentences.some((sentence) =>
    /(?:分かり次第|わかり次第|判明次第)[、,]?(?:改めて)?(?:ご)?連絡/.test(sentence)
    || /(?:到着|到着見込み|到着時刻|到着時間).{0,20}(?:後ほど|改めて)(?:ご)?連絡/.test(sentence)
    || /(?:本日|今日|明日)?\d{1,2}時(?:\d{1,2}分)?(?:まで)?に.{0,20}(?:改めて|再度)?(?:ご)?連絡/.test(sentence)
  );
  if (arrivalUnknown && !hasArrivalEstimate && !hasFollowUp) {
    lines.push(casual ? "到着見込みが分かり次第、改めて連絡します。" : "到着見込みが分かり次第、改めてご連絡いたします。");
  }

  return lines.length ? [lines.join("\n")] : [];
}

function dmReplyBodyLines(incoming, detail) {
  const casual = state.tone === "casual" || el.relationship.value === "friend";
  const source = `${incoming} ${detail}`;
  const lines = [];

  if (/コラボ|タイアップ|取材|案件|仕事.*依頼|依頼.*提案/.test(source)) {
    lines.push(casual ? "声をかけてくれてありがとう。" : "お声がけいただきありがとうございます。");
    const asksForDetails = /条件|希望日|日程|報酬|内容|詳細|媒体|予算|金額/.test(detail);
    const replySchedule = detail.match(/((?:本日|今日|明日|明後日|\d{1,2}月\d{1,2}日)[^。！？]{0,12}?まで)(?:に)?(?:改めて)?(?:返信|回答|連絡)/);
    if (asksForDetails) {
      const requestedDetails = [];
      if (/企画(?:の)?概要|企画内容|内容|詳細/.test(detail)) requestedDetails.push(casual ? "企画内容" : "企画の概要");
      if (/掲載(?:予定の)?媒体|媒体/.test(detail)) requestedDetails.push(casual ? "掲載する媒体" : "掲載予定の媒体");
      if (/希望日|日程/.test(detail)) requestedDetails.push("希望日");
      if (/報酬|予算|金額/.test(detail)) requestedDetails.push(casual ? "報酬などの条件" : "報酬を含む条件");
      if (!requestedDetails.length && /条件/.test(detail)) requestedDetails.push("条件");

      const detailList = [...new Set(requestedDetails)];
      const lastDetail = detailList.pop();
      const joinedDetails = detailList.length ? `${detailList.join("、")}、${lastDetail}` : lastDetail;
      lines.push(casual
        ? `検討したいので、${joinedDetails}を教えてください。`
        : `内容を検討したいため、${joinedDetails}をお知らせいただけますでしょうか。`);
    } else if (replySchedule) {
      lines.push(casual
        ? `内容を確認して、${replySchedule[1]}に返信します。`
        : `内容を確認のうえ、${replySchedule[1]}に返信いたします。`);
    } else {
      lines.push(casual ? "内容を確認して、改めて返信します。" : "内容を確認のうえ、改めて返信いたします。");
    }

    if (replySchedule && asksForDetails) {
      lines.push(casual
        ? `確認後、${replySchedule[1]}に返信します。`
        : `確認後、${replySchedule[1]}に返信いたします。`);
    }
    return lines;
  }

  if (/商品|サービス|料金|在庫|仕様|問い合わせ|質問|詳しく|教えて/.test(incoming)) {
    lines.push(casual ? "問い合わせありがとう。" : "お問い合わせありがとうございます。");
    if (/詳細ページ|商品ページ|プロフィール|リンク|URL/.test(detail)) {
      lines.push(casual
        ? "詳しい内容は商品詳細ページを確認してください。分からないことがあれば、気軽に聞いてください。"
        : "詳しい内容は商品詳細ページをご確認ください。ご不明な点がありましたら、確認したい内容をお知らせください。");
      return lines;
    }
  }

  if (/確認|調べ|回答|返信/.test(detail) && /明日|本日|今日|\d{1,2}時|まで/.test(detail)) {
    if (!lines.length) lines.push(casual ? "連絡ありがとう。" : "ご連絡ありがとうございます。");
    let schedule = detail
      .replace(/問い合わせへのお礼[。.]?/g, "")
      .replace(/確認が必要なため[、,]?/g, "確認が必要なため、")
      .replace(/お時間をいただきたい(?:です)?/g, "お時間をください")
      .trim();
    lines.push(casual ? politeSentence(schedule) : politeSentence(schedule).replace(/お時間をください。?$/, "お時間をいただけますと幸いです。"));
    return lines;
  }

  const usefulDetail = detail && !/^(?:短く)?自然に返したい[。.]?$/.test(detail);
  if (usefulDetail) {
    if (!lines.length) lines.push(casual ? "連絡ありがとう。" : "ご連絡ありがとうございます。");
    lines.push(...humanizeCore(detail, "reply"));
    return lines;
  }

  if (!lines.length) lines.push(casual ? "連絡ありがとう。" : "ご連絡ありがとうございます。");
  lines.push(casual ? "内容を確認して、改めて返信します。" : "内容を確認のうえ、改めて返信いたします。");
  return lines;
}

function paidLeaveBodyLines(incoming, detail) {
  const casual = state.tone === "casual" || el.relationship.value === "friend";
  const lines = [];

  if (incoming) {
    let request = cleanText(incoming)
      .replace(/有給休暇を(?:取得し|取り)たい(?:です)?/g, casual ? "有給休暇を取りたいです" : "有給休暇を取得したく、ご相談いたします")
      .replace(/休暇を(?:取得し|取り)たい(?:です)?/g, casual ? "休暇を取りたいです" : "休暇を取得したく、ご相談いたします")
      .replace(/(午前休|午後休|半休)を(?:取得し|取り)たい(?:です)?/g, casual ? "$1を取りたいです" : "$1を取得したく、ご相談いたします")
      .replace(/休みたい(?:です)?/g, casual ? "休みたいです" : "休暇を取得したく、ご相談いたします");
    if (!/[。！？!?]$/.test(request)) request += "。";
    lines.push(request);
  } else {
    lines.push(casual ? "休暇を取りたいです。" : "休暇を取得したく、ご相談いたします。");
  }

  splitSentences(detail).forEach((sentence) => {
    let follow = sentence;
    if (!casual) {
      if (/ため$/.test(follow)) follow += "です";
      follow = follow
        .replace(/完了(?:する|します|予定です)?$/, "完了いたします")
        .replace(/共有(?:する|します|予定です)?$/, "共有いたします")
        .replace(/引き継(?:ぐ|ぎます|ぐ予定です)$/, "引き継ぎます")
        .replace(/勤務(?:する|します|予定です)?$/, "勤務いたします")
        .replace(/確認(?:する|します|する予定です)?$/, "確認いたします")
        .replace(/対応(?:する|します|する予定です)?$/, "対応いたします")
        .replace(/確認できる$/, "確認できます")
        .replace(/連絡可能$/, "連絡を確認できます")
        .replace(/連絡不可$/, "連絡を確認できません");
    }
    if (!/[。！？!?]$/.test(follow)) follow += "。";
    lines.push(follow);
  });

  return lines;
}

function meetingRequestBodyLines(incoming, detail) {
  const casual = state.tone === "casual" || el.relationship.value === "friend";
  const lines = [];

  if (incoming) {
    let request = cleanText(incoming).replace(/[。！？!?]+$/, "");
    if (!casual) {
      request = request
        .replace(/(.+?)について(?:一度)?(?:ご)?相談したい(?:です)?$/, "$1についてご相談したく、ご連絡いたしました")
        .replace(/(.+?)について(?:一度)?(?:お)?打ち合わせ(?:を)?(?:したい|お願いしたい)(?:です)?$/, "$1についてお打ち合わせをお願いしたく、ご連絡いたしました")
        .replace(/(.+?)説明の機会をいただきたい(?:です)?$/, "$1説明の機会をいただけますでしょうか");
    }
    lines.push(politeSentence(request));
  } else {
    lines.push(casual
      ? "打ち合わせをお願いしたいです。"
      : "お打ち合わせをお願いしたく、ご連絡いたしました。");
  }

  splitSentences(detail).forEach((sentence) => {
    const candidateList = sentence.replace(/^候補(?:日時|日)?は/, "").replace(/です$/, "");
    const isCandidateList = /^候補(?:日時|日)?は/.test(sentence)
      || (!/(変更|希望|から)/.test(sentence) && /(?:月|日|時).*(?:、|,|または|と).*(?:月|日|時)/.test(sentence));
    if (isCandidateList) {
      lines.push(`候補日時は${candidateList}です。`);
      return;
    }

    let follow = sentence;
    if (!casual) {
      follow = follow
        .replace(/都合のよい日時を(?:伺い|教えてもらい)たい(?:です)?$/, "ご都合のよい日時をお知らせいただけますでしょうか")
        .replace(/(?:事前に)?資料を(?:先に|事前に)?確認してほしい(?:です)?$/, "事前に資料をご確認いただけますでしょうか")
        .replace(/^(オンライン|訪問|対面|電話|Zoom|Teams)で(\d+分|\d+時間(?:半)?)$/, "$1で$2を予定しております")
        .replace(/オンラインで実施したい(?:です)?$/, "オンラインでの実施を予定しております")
        .replace(/訪問したい(?:です)?$/, "訪問での実施を希望しております");
    }
    lines.push(politeSentence(follow));
  });

  const asksAvailability = /都合.+日時|候補.+知らせ|お知らせいただけ|教えていただけ|伺い/.test(`${incoming} ${detail}`);
  if (!asksAvailability) {
    lines.push(casual
      ? "都合のよい日時を教えてください。難しければ、別の候補を2〜3個お願いします。"
      : "ご都合のよい日時をお知らせいただけますでしょうか。難しい場合は、別の候補を2〜3個いただけますと幸いです。");
  }

  return lines;
}

function deadlineExtensionBodyLines(incoming, detail) {
  const casual = state.tone === "casual" || el.relationship.value === "friend";
  const lines = [];

  splitSentences(incoming).forEach((sentence) => {
    let target = sentence.replace(/[。！？!?]+$/, "");
    if (!casual) {
      target = target
        .replace(/(.+?)について相談が(?:ある|あります)$/, "$1について、提出期限をご相談したくご連絡しました")
        .replace(/(.+?)について(?:期限|締切)を延長したい(?:です)?$/, "$1について、提出期限の延長をご相談したくご連絡しました")
        .replace(/(.+?)が期限に間に合わない見込み(?:です)?$/, "$1について、当初の期限までの完成が難しい見込みです")
        .replace(/(.+?)が完了しない見込み(?:です)?$/, "$1について、当初の期限までの完了が難しい見込みです");
    }
    lines.push(politeSentence(target));
  });

  const detailSentences = splitSentences(detail).flatMap((sentence) =>
    sentence
      .split(/、(?=(?:(?:本日|今日|明日|今週|来週)[^、。]*?)?(?:途中版|完成部分|残り))/)
      .map((part) => part.trim())
      .filter(Boolean),
  );

  detailSentences.forEach((sentence) => {
    let follow = sentence.replace(/[。！？!?]+$/, "");
    if (!casual) {
      follow = follow
        .replace(/^完成部分を(.+?)(?:送り|送る|送ります)[、,]残りを(.+?)までに提出したい(?:です)?$/, "完成している部分は$1共有いたします。残りは$2までに提出いたします")
        .replace(/^(.+?)ため[、,]?(?:(?:提出期限|期限|締切)を)?(.+?)まで(?:期限を)?延長(?:(?:を)?お願い(?:したい|し)|したい)(?:です)?$/, "$1ため、提出期限を$2まで延長いただけないでしょうか")
        .replace(/^(.+?)ため[、,]?(.+?)まで待ってほしい(?:です)?$/, "$1ため、$2までお時間をいただけないでしょうか")
        .replace(/^(?:(?:提出期限|期限|締切)を)?(.+?)まで(?:期限を)?延長(?:(?:を)?お願い(?:したい|し)|したい)(?:です)?$/, "提出期限を$1まで延長いただけないでしょうか")
        .replace(/(.+?)まで待ってほしい(?:です)?$/, "$1までお時間をいただけないでしょうか")
        .replace(/完成部分を(.+?)(?:送り|送る|送ります)(?=[、,]|$)/, "完成している部分は$1共有いたします")
        .replace(/残りを(.+?)までに提出したい(?:です)?$/, "残りは$1までに提出いたします")
        .replace(/^(.+?)に途中版を共有(?:する|します)(?:予定です)?$/, "途中版は$1に共有いたします")
        .replace(/途中版を(.+?)共有(?:する|します)(?:予定です)?$/, "途中版は$1共有いたします")
        .replace(/(.+?)に(?:再度|改めて)?(?:進捗を)?報告(?:する|します)(?:予定です)?$/, "$1に改めて進捗をご報告いたします")
        .replace(/(.+?)までに提出(?:する|します)(?:予定です)?$/, "$1までに提出いたします");
    }
    lines.push(politeSentence(follow));
  });

  if (!lines.length) {
    lines.push(casual
      ? "提出期限を延ばせるか相談したいです。"
      : "提出期限の延長をご相談したく、ご連絡しました。");
  }
  if (!lines.some((line) => /延長いただけ|お時間をいただけ|問題ないか|ご相談/.test(line))) {
    lines.push(casual
      ? "この予定で問題ないか確認をお願いします。"
      : "恐れ入りますが、こちらの予定で問題ないかご確認いただけますでしょうか。");
  }
  return lines;
}

function bossReminderBodyLines(incoming, detail) {
  const lines = [];

  splitSentences(incoming).forEach((sentence) => {
    const request = sentence
      .replace(/(.+?)の承認状況を(?:伺い|知り)たい(?:です)?$/, "$1について、現在の承認状況をお伺いできますでしょうか")
      .replace(/(.+?)の確認状況を(?:伺い|知り)たい(?:です)?$/, "$1について、現在のご確認状況をお伺いできますでしょうか")
      .replace(/(.+?)を承認してほしい(?:です)?$/, "$1をご承認いただけますでしょうか")
      .replace(/(.+?)を確認してほしい(?:です)?$/, "$1をご確認いただけますでしょうか")
      .replace(/(.+?)の判断をお願いしたい(?:です)?$/, "$1について、ご判断をお願いできますでしょうか")
      .replace(/(.+?)が承認待ち(?:です)?$/, "$1は現在、承認待ちとなっております")
      .replace(/(.+?)が確認待ち(?:です)?$/, "$1は現在、確認待ちとなっております");
    lines.push(politeSentence(request));
  });

  splitSentences(detail).forEach((sentence) => {
    const follow = sentence
      .replace(/^(.+?ため)[、,](.+?)までに承認が必要(?:です)?$/, "$1、可能でしたら$2までにご承認いただけますでしょうか")
      .replace(/^(.+?ため)[、,](.+?)までに確認が必要(?:です)?$/, "$1、可能でしたら$2までにご確認いただけますでしょうか")
      .replace(/(.+?)までに承認が必要(?:です)?$/, "可能でしたら、$1までにご承認いただけますでしょうか")
      .replace(/(.+?)までに確認が必要(?:です)?$/, "可能でしたら、$1までにご確認いただけますでしょうか")
      .replace(/(.+?)までに(?:返信|回答)してほしい(?:です)?$/, "$1までにご返信いただけますでしょうか")
      .replace(/確認予定時刻を教えてほしい(?:です)?$/, "ご確認いただける予定時刻をお知らせいただけますでしょうか")
      .replace(/回答予定時刻を教えてほしい(?:です)?$/, "ご回答いただける予定時刻をお知らせいただけますでしょうか")
      .replace(/修正の有無だけ(.+?)返信してほしい(?:です)?$/, "修正の有無だけ$1ご返信いただけますでしょうか")
      .replace(/(.+)で使(?:う|います)(?:ため)?$/, "$1で使用するためです")
      .replace(/(.+)に進むため$/, "$1に進むためです");
    lines.push(politeSentence(follow));
  });

  if (!lines.length) {
    lines.push("先日お願いした件について、現在のご確認状況をお伺いできますでしょうか。");
  }
  if (!lines.some((line) => /難しい場合|予定時刻|回答時刻|目安/.test(line))) {
    lines.push("難しい場合は、ご確認いただける時刻の目安をお知らせください。");
  }
  return lines;
}

function paymentReminderBodyLines(incoming, detail) {
  const lines = [];

  splitSentences(incoming).forEach((sentence) => {
    let request = sentence
      .replace(/(.+?)のお支払いについて確認したい(?:です)?$/, "$1のお支払いについて確認したく、ご連絡しました")
      .replace(/(.+?)の入金状況を確認したい(?:です)?$/, "$1の入金状況を確認したく、ご連絡しました")
      .replace(/(.+?)が未払い(?:です)?$/, "$1について、現時点で入金を確認できておりません")
      .replace(/(.+?)の支払いがまだ(?:です)?$/, "$1について、現時点で入金を確認できておりません");
    if (!/入金|支払|請求/.test(request)) {
      request = `${request}について、入金状況を確認したくご連絡しました`;
    }
    lines.push(politeSentence(request));
  });

  splitSentences(detail).forEach((sentence) => {
    const follow = sentence
      .replace(/(?:現時点で|現在)?入金を確認できてい(?:ない(?:です)?|ません)$/, "現時点で入金を確認できておりません")
      .replace(/入金が確認できてい(?:ない(?:です)?|ません)$/, "現時点で入金を確認できておりません")
      .replace(/(.+?)までに入金予定日を返信してほしい(?:です)?$/, "$1までに入金予定日をご返信いただけますでしょうか")
      .replace(/(.+?)までに支払い予定日を返信してほしい(?:です)?$/, "$1までにお支払い予定日をご返信いただけますでしょうか")
      .replace(/支払予定日を確認したい(?:です)?$/, "お支払い予定日をお知らせいただけますでしょうか")
      .replace(/入金予定日を確認したい(?:です)?$/, "入金予定日をお知らせいただけますでしょうか")
      .replace(/請求書を再添付(?:する|します)(?:ので)?$/, "請求書を再度添付いたします")
      .replace(/行き違い(?:なら|でしたら)申し訳ない(?:です)?$/, "行き違いですでにお手続き済みでしたら、何卒ご容赦ください")
      .replace(/すでに(?:支払い|お支払い|入金|振り込み|振込)済みなら(.+)$/, "すでにお手続き済みでしたら、$1");
    lines.push(politeSentence(follow));
  });

  if (!lines.length) {
    lines.push("先日お送りした請求書について、現時点で入金を確認できていないためご連絡しました。");
  }
  if (!lines.some((line) => /行き違い|手続き済み|振込済み|支払い済み/.test(line))) {
    lines.push("行き違いですでにお手続き済みでしたら、何卒ご容赦ください。");
  }
  if (!lines.some((line) => /ご確認|ご返信|お知らせいただけ|予定日/.test(line))) {
    lines.push("お手数ですが、ご入金状況をご確認いただけますでしょうか。");
  }
  return lines;
}

function bodyLines(purpose, incoming, detail) {
  const parts = [profile?.useIncoming === false ? "" : incoming, detail].filter(Boolean);
  const core = parts.length ? parts.join("。") : "用件について確認したうえで、あらためてご連絡します。";

  if (purpose === "reply" && tool.id === "dm-reply") {
    return dmReplyBodyLines(incoming, detail);
  }

  if (purpose === "request" && tool.id === "schedule-adjust") {
    const lines = [];
    if (incoming) {
      const request = cleanText(incoming)
        .replace(/(?:を)?したい(?:です)?$/, "をお願いできますでしょうか")
        .replace(/設定したい(?:です)?$/, "設定をお願いできますでしょうか");
      lines.push(/[。！？!?]$/.test(request) ? request : `${request}。`);
    }
    if (detail) {
      splitSentences(detail).forEach((sentence) => {
        const candidateList = sentence.replace(/^候補(?:日時)?は/, "").replace(/です$/, "");
        const isCandidateList = /^候補(?:日時)?は/.test(sentence)
          || (!/(変更|希望|から)/.test(sentence) && /\d.+[、,].*\d/.test(sentence));
        if (isCandidateList) {
          lines.push(`候補日時は${candidateList}です。`);
        } else {
          lines.push(politeSentence(sentence));
        }
      });
    }
    const asksAvailability = /都合.+日時|お知らせ|教えて/.test(`${incoming} ${detail}`);
    lines.push(asksAvailability
      ? "難しい場合は、別の候補を2〜3個いただけますと幸いです。"
      : "ご都合のよい日時をお知らせいただけますでしょうか。難しい場合は、別の候補を2〜3個いただけますと幸いです。");
    return lines;
  }

  if (purpose === "request" && tool.id === "task-request") {
    const lines = incoming ? [politeSentence(incoming)] : [];
    splitSentences(detail).forEach((sentence) => {
      if (/^(?:本日|今日|明日|今週|来週)?\d{1,2}時(?:\d{1,2}分)?(?:ごろ|頃)?まで$/.test(sentence) || /^(?:本日中|今日中|明日中|今週中|来週中|午前中|午後中)$/.test(sentence)) {
        lines.push(`希望期限は${sentence}です。`);
      } else if (/ため$/.test(sentence)) {
        lines.push(`理由は${sentence}です。`);
      } else {
        lines.push(politeSentence(sentence));
      }
    });
    lines.push("難しい場合は、対応可能な時刻をお知らせください。");
    return lines;
  }

  if (purpose === "request" && tool.id === "paid-leave-request") {
    return paidLeaveBodyLines(incoming, detail);
  }

  if (purpose === "request" && tool.id === "meeting-request") {
    return meetingRequestBodyLines(incoming, detail);
  }

  if (purpose === "request" && tool.id === "deadline-extension-request") {
    return deadlineExtensionBodyLines(incoming, detail);
  }

  if (purpose === "remind" && tool.id === "boss-reminder") {
    return bossReminderBodyLines(incoming, detail);
  }

  if (purpose === "remind" && tool.id === "payment-reminder") {
    return paymentReminderBodyLines(incoming, detail);
  }

  const polishedCore = humanizeCore(core, purpose);
  const conciseCore = polishedCore.length ? polishedCore.join("\n") : cleanText(core);

  if (purpose === "rewrite") {
    let rewritten = rewriteOriginal(incoming, detail);
    const rewrittenDetail = rewriteDetail(detail);
    const specificDeadline = detail.match(/((?:本日|今日|明日|今週|来週)\s*\d{1,2}時(?:\d{1,2}分)?(?:ごろ|頃)?まで)/)?.[1];
    if (specificDeadline && /(?:本日|今日|明日|今週|来週)までに/.test(rewritten)) {
      rewritten = rewritten.replace(/(?:本日|今日|明日|今週|来週)までに/, `${specificDeadline}に`);
      return [rewritten];
    }
    if (
      rewritten === "確認のうえ、改めてご連絡いたします" &&
      rewrittenDetail.includes("確認のうえ、改めてご連絡いたします")
    ) {
      return [rewrittenDetail];
    }
    return rewrittenDetail ? [rewritten, rewrittenDetail] : [rewritten];
  }

  if (purpose === "decline") {
    if (tool.id === "sales-dm-decline") {
      if (/資料/.test(detail) && /(送って|送付|ほしい|受け取り)/.test(detail)) {
        return [
          "現時点では打ち合わせのお時間を設けることが難しい状況です。",
          "まずはサービス概要と料金が分かる資料をお送りいただけますでしょうか。必要になりましたら、こちらから改めてご連絡いたします。",
        ];
      }
      if (/今後/.test(detail) && /(不要|控えて|停止|断り)/.test(detail)) {
        return [
          "検討の予定がないため、今回は辞退いたします。",
          "恐れ入りますが、今後の営業のご案内はお控えくださいますようお願いいたします。",
        ];
      }
      if (/予算|費用/.test(detail)) {
        return [
          "現在の予算と優先事項を踏まえ、今回は導入を見送らせていただきます。",
          "ご期待に沿えず恐縮ですが、何卒ご了承ください。",
        ];
      }
      if (/導入予定|検討予定|見送/.test(detail)) {
        return ["現時点では導入の予定がないため、今回は見送らせていただきます。"];
      }
      return [
        humanizeCore(detail || "現時点では導入の予定がありません。", "decline").join("\n"),
        "今回は見送らせていただきます。",
      ];
    }
    const reason = core || "今回は都合が合わず、対応が難しい状況です。";
    const polishedReason = humanizeCore(reason, "decline").join("\n");
    return state.length === "short"
      ? [polishedReason, "また機会がありましたら、ぜひお願いいたします。"]
      : [
          polishedReason,
          "せっかくお声がけいただいたところ恐縮ですが、今回は見送らせていただけますと幸いです。",
          "また別の機会がありましたら、ぜひお願いいたします。",
        ];
  }

  if (purpose === "remind") {
    return state.length === "short"
      ? [conciseCore, "可能な範囲でご確認いただけますでしょうか。"]
      : [
          conciseCore,
          "行き違いでしたら申し訳ありません。",
          "お手すきの際に、現在の状況だけでもご共有いただけますと助かります。",
        ];
  }

  if (purpose === "apology") {
    return state.length === "short"
      ? [conciseCore, "今後は同じことがないよう注意いたします。"]
      : [conciseCore, "現在、必要な対応を進めております。", "今後は確認を徹底し、再発防止に努めます。"];
  }

  if (purpose === "thanks") {
    return state.length === "short"
      ? [conciseCore || "ご対応いただき、大変助かりました。"]
      : [conciseCore || "ご対応いただき、大変助かりました。", "引き続き、どうぞよろしくお願いいたします。"];
  }

  if (purpose === "request") {
    const follow = /でしょうか|幸いです|お願いいたします/.test(conciseCore)
      ? ""
      : "可能でしたらご対応をお願いいたします。";
    return state.length === "short"
      ? [conciseCore, follow]
      : [
          conciseCore,
          "ご都合のよいタイミングでご確認いただけますと幸いです。",
        ];
  }

  if (purpose === "report") {
    if (tool.id === "absence-message") return absenceBodyLines(incoming, detail);
    if (tool.id === "health-absence-message") {
      const healthLines = [incoming, detail]
        .flatMap(splitSentences)
        .map((sentence) => `${sentence}。`);
      return healthLines.length ? [healthLines.join("\n")] : [];
    }
    if (tool.id === "late-arrival-message") return lateArrivalBodyLines(incoming, detail);
    return state.length === "short"
      ? [conciseCore]
      : [conciseCore, "現時点で大きな懸念があれば、あわせて共有いたします。", "次の対応が決まり次第、続けてご報告します。"];
  }

  return state.length === "short"
    ? [conciseCore]
    : [conciseCore, "確認が必要な点があれば、あらためて共有いたします。"];
}

function generate() {
  const purpose = el.purpose.value;
  const incoming = cleanText(el.incoming.value);
  const detail = cleanText(el.detail.value);
  const lines = [];

  if (!isChatLike()) {
    lines.push(`件名：${defaultSubject()}`, "");
  }

  const first = opener(purpose);
  if (first) lines.push(first);

  const bodies = bodyLines(purpose, incoming, detail);
  bodies.forEach((line) => {
    if (!line) return;
    lines.push("", line);
  });

  const end = purpose === "rewrite" ? "" : closing();
  if (end) lines.push("", end);

  el.output.textContent = soften(lines.join("\n"));
}

async function copyOutput() {
  const text = el.output.textContent.trim();
  if (!text) {
    showToast("先に文章を作ってください");
    return;
  }

  const copyButton = document.getElementById("copyBtn");
  const originalLabel = copyButton.textContent;
  copyButton.textContent = "コピー中…";
  copyButton.disabled = true;

  // Let the pressed state paint before invoking the clipboard API. Some
  // browsers can take hundreds of milliseconds to resolve the permission
  // check, and waiting first would make the button appear unresponsive.
  await new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  });

  let copied = false;
  try {
    await navigator.clipboard.writeText(text);
    copied = true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    try {
      area.select();
      copied = document.execCommand("copy");
    } catch {
      // The browser can block the fallback too.
    } finally {
      area.remove();
    }
  } finally {
    copyButton.textContent = originalLabel;
    copyButton.disabled = false;
  }
  showToast(copied ? "コピーしました" : "コピーできませんでした。文面を選択してコピーしてください");
}

document.querySelectorAll(".segmented").forEach((group) => {
  group.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    group.querySelectorAll("button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    state[group.dataset.group] = button.dataset.value;
    generate();
  });
});

const templateButtons = Array.from(document.querySelectorAll(".template-button"));

function setSegmentValue(groupName, value) {
  const group = document.querySelector(`.segmented[data-group="${groupName}"]`);
  if (!group) return;
  group.querySelectorAll("button").forEach((button) => {
    button.classList.toggle("active", button.dataset.value === value);
  });
  state[groupName] = value;
}

function applyTemplate(template) {
  if (!template) return;
  const [, incoming, detail, relationship, tone, length] = template;
  el.incoming.value = incoming;
  el.detail.value = detail;
  el.purpose.value = profile?.purpose || (categoryDefaults[tool.category] || categoryDefaults["チャット"]).purpose;
  el.relationship.value = relationship || profile?.relationship || "work";
  setSegmentValue("tone", tone || "polite");
  setSegmentValue("length", length || "short");
  generate();
}

templateButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.templateIndex);
    applyTemplate(profile?.templates[index]);
  });
});

document.getElementById("generateBtn").addEventListener("click", generate);
document.getElementById("copyBtn").addEventListener("click", copyOutput);
document.getElementById("clearBtn").addEventListener("click", () => {
  el.incoming.value = "";
  el.detail.value = "";
  el.output.textContent = "";
  showToast("クリアしました");
});

[el.incoming, el.purpose, el.relationship, el.detail].forEach((input) => {
  input.addEventListener("input", generate);
  input.addEventListener("change", generate);
});

const defaults = categoryDefaults[tool.category] || categoryDefaults["チャット"];

if (profile) {
  el.incomingLabel.textContent = profile.incomingLabel;
  el.detailLabel.textContent = profile.detailLabel;
  el.incoming.placeholder = profile.incomingPlaceholder;
  el.detail.placeholder = profile.detailPlaceholder;
  templateButtons.forEach((button, index) => {
    const template = profile.templates[index];
    button.hidden = !template;
    if (template) button.textContent = template[0];
  });
  applyTemplate(profile.templates[0]);
} else {
  el.purpose.value = defaults.purpose;
  el.detail.value = defaults.detail;
  generate();
}
