export interface PromptTemplate {
  id: string;
  category: string;
  title: string;
  iconName: string;
  prompt: string;
  systemPrompt?: string;
}

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: 'summarize',
    category: '文章作業',
    title: '要約・ポイント抽出',
    iconName: 'FileText',
    prompt: '以下の文章の重要なポイントを3つの箇条書きで分かりやすく要約してください：\n\n[ここに文章を貼り付け]',
    systemPrompt: 'あなたは優秀な文章編集者です。要点を的確に抽出し、整理された箇条書きで回答してください。',
  },
  {
    id: 'email-formal',
    category: 'ビジネス',
    title: '丁寧なビジネスメール',
    iconName: 'Mail',
    prompt: '以下の要件をもとに、相手に失礼のない丁寧なビジネスメールを作成してください：\n- 目的:\n- 対象相手:\n- 伝えるべき内容:',
    systemPrompt: 'あなたは日本のビジネスマナーに精通したアシスタントです。適切な敬語表現と綺麗な構成でメールを作成してください。',
  },
  {
    id: 'code-refactor',
    category: 'プログラミング',
    title: 'コード解説＆リファクタリング',
    iconName: 'Code',
    prompt: '以下のコードの動作を解説し、改善できる点（性能・可読性・エラーハンドリング）があれば修正コードを提示してください：\n\n```\n\n```',
    systemPrompt: 'あなたは熟練のソフトウェアエンジニアです。モダンな書き方とベストプラクティスに基づいた解説と修正コードを提示してください。',
  },
  {
    id: 'translate-ja-en',
    category: '翻訳',
    title: '日本語 ➔ 英語 高品質翻訳',
    iconName: 'Languages',
    prompt: '以下の日本語を、自然でプロフェッショナルな英語表現に翻訳してください：\n\n[日本語の文章]',
    systemPrompt: 'あなたはプロの翻訳家です。直訳ではなく、文脈に合わせた自然で表現豊かな英語に翻訳してください。',
  },
  {
    id: 'brainstorm',
    category: 'アイデア',
    title: '企画・アイデア10選',
    iconName: 'Lightbulb',
    prompt: '以下のテーマについて、斬新で実現可能性のあるアイデアを10個提案してください：\nテーマ: ',
    systemPrompt: 'あなたはクリエイティブディレクターです。多角的な視点からユニークなアイデアを提案してください。',
  },
  {
    id: 'proofread',
    category: '文章作業',
    title: '文章校正・誤字チェック',
    iconName: 'CheckCheck',
    prompt: '以下の文章の誤字脱字、文法の不自然さを指摘し、修正した自然な文章を作成してください：\n\n[チェックしたい文章]',
    systemPrompt: 'あなたはプロの文章校正者です。間違いを指摘したうえで、読みやすい修正文を提示してください。',
  },
];
